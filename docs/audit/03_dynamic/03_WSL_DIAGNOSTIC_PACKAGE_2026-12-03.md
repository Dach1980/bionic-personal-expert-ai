# 03 — Единый WSL диагностический пакет, 2026-12-03

**Не исполнен агентом:** WSL/E_ACCESSDENIED. Оператор запускает весь блок один раз в существующем Ubuntu WSL под своей обычной учетной записью. Не sudo. Не включать shell tracing. Не менять окружение. Команда проверяет только известный контекст, не выводит kubeconfig, env, секреты, сырые логи, реальные документы. Не создает файлов/записей, не выполняет inference. Временные переменные существуют только в процессе Bash. Никаких установок.

~~~bash
bash -s <<'AUDIT'
set -u
set -o pipefail
export GIT_OPTIONAL_LOCKS=0
run() {
  local label="$1" out rc
  shift
  out=$(timeout 12 "$@" 2>/dev/null); rc=$?
  printf '[%s] exit=%s ' "$label" "$rc"
  if [ "$rc" -ne 0 ]; then printf 'BLOCKED_OR_ERROR\n'; return 1; fi
  printf 'OK\n'
  if [ -z "$out" ]; then printf '(empty; not readiness evidence)\n'; else printf '%s\n' "$out" | sed -n '1,40p'; fi
}
printf '== tools ==\n'
for c in timeout git docker kubectl curl python3; do
  command -v "$c" >/dev/null 2>&1 && printf '%s present\n' "$c" || printf '%s BLOCKED\n' "$c"
done
if ! command -v timeout >/dev/null; then echo 'BLOCKED timeout missing'; exit 1; fi
run git-version git --version || :
for r in bionic-personal-expert-ai Personal_Expert_AI Personal_Expert_AI_Web ConstructDrawingAI; do
  d="/mnt/d/Projects/$r"
  if [ ! -d "$d" ]; then echo "$r BLOCKED missing"; continue; fi
  run "$r HEAD" git -c "safe.directory=$d" -C "$d" rev-parse HEAD || :
  s=$(timeout 12 git -c "safe.directory=$d" -C "$d" status --porcelain 2>/dev/null); rc=$?
  if [ "$rc" -eq 0 ]; then
    if [ -n "$s" ]; then n=$(printf '%s\n' "$s" | wc -l); else n=0; fi
    printf '%s status exit=0 entries=%s\n' "$r" "$n"
  else printf '%s status BLOCKED exit=%s\n' "$r" "$rc"; fi
done
run docker-version docker version --format '{{.Client.Version}} / {{.Server.Version}}' || :
run docker-ps docker ps --format '{{.Names}} | {{.Status}}' || :
run kubectl-client kubectl version --client || :
k="$HOME/.kube/pea-work-k3d.yaml"
if [ -r "$k" ] && command -v kubectl >/dev/null; then
  K=(kubectl --kubeconfig "$k" --context k3d-k3d-bionic --request-timeout=8s -n bionic-gpt)
  if run pods "${K[@]}" get pods --no-headers; then
    run deployments "${K[@]}" get deployments --no-headers || :
    run services "${K[@]}" get svc -o 'custom-columns=NAME:.metadata.name,TYPE:.spec.type' || :
    run images "${K[@]}" get pods -o 'custom-columns=POD:.metadata.name,IMAGE:.status.containerStatuses[*].image,IMAGE_ID:.status.containerStatuses[*].imageID' || :
    run status "${K[@]}" get pods -o 'custom-columns=POD:.metadata.name,PHASE:.status.phase,READY:.status.containerStatuses[*].ready,RESTARTS:.status.containerStatuses[*].restartCount,WAITING:.status.containerStatuses[*].state.waiting.reason' || :
    run cron "${K[@]}" get deployment cron --no-headers || :
    # Only count allowlisted error categories; never print log content.
    for deploy in nginx bionic-gpt; do
      if ! command -v python3 >/dev/null; then echo "$deploy aggregate BLOCKED"; continue; fi
      timeout 15 "${K[@]}" logs "deployment/$deploy" --since=30m --tail=1000 --limit-bytes=1048576 2>/dev/null |
        python3 -c 'import sys; s=sys.stdin.read().lower(); print("markers", {k:s.count(k) for k in ("upstream timed out","error generating sse","no user query found","streaming failed")})'
      rc=("${PIPESTATUS[@]}")
      printf '%s aggregate kubectl_exit=%s parser_exit=%s\n' "$deploy" "${rc[0]}" "${rc[1]}"
      if [ "${rc[0]}" -ne 0 ] || [ "${rc[1]}" -ne 0 ]; then echo 'BLOCKED: counts invalid'; fi
    done
  else echo 'K8s subordinate checks BLOCKED'; fi
else echo 'K8s BLOCKED: known kubeconfig or CLI unavailable'; fi
printf '== HTTP status only ==\n'
for u in http://127.0.0.1:8000/health http://127.0.0.1:30000/ http://172.30.240.1:1234/v1/models; do
  code=$(timeout 8 curl --noproxy '*' --max-time 5 -s -o /dev/null -w '%{http_code}' "$u" 2>/dev/null); rc=$?
  printf '%s curl_exit=%s status=%s\n' "$u" "$rc" "${code:-000}"
  if [ "$rc" -ne 0 ]; then echo 'BLOCKED_OR_TRANSPORT_ERROR'; fi
done
# Only known historical LM endpoint, no inference, no model load.
if command -v python3 >/dev/null && command -v curl >/dev/null; then
  timeout 8 curl --noproxy '*' --max-time 5 -fsS http://172.30.240.1:1234/v1/models 2>/dev/null |
    python3 -c 'import sys,json; b=sys.stdin.buffer.read(1048577); assert len(b)<=1048576; d=json.loads(b); a=d["data"]; print("model_count",len(a),"qwen3.5-9b_listed",any(x.get("id")=="qwen/qwen3.5-9b" for x in a))' 2>/dev/null
  rc=("${PIPESTATUS[@]}"); printf 'models curl_exit=%s parser_exit=%s\n' "${rc[0]}" "${rc[1]}"
  if [ "${rc[0]}" -ne 0 ] || [ "${rc[1]}" -ne 0 ]; then echo 'BLOCKED: registry not verified'; fi
fi
echo 'DONE: no functional suite executed'
AUDIT
~~~

## Интерпретация
- exit 0 означает успешное выполнение конкретной команды, не автоматический PASS готовности. Пустой список не доказательство отсутствия ошибок. HTTP 302 — доступность входа, не авторизация; 200 /health — только health response. HTTP 000/ненулевой exit — transport BLOCKED.
- Pods Ready/Running, restart/wait reason, фактический imageID: сверить с историческим 10/11 и cron CreateContainerConfigError. Если deployment cron называется иначе, не угадывать: читать строку inventory и отметить BLOCKED.
- Ошибки считаются только по ограниченному окну 30m / 1000 строк / 1 MiB; ноль не доказывает отсутствие исторических ошибок. При ошибке любой стадии pipeline числа недействительны.
- Model listed не означает loaded/готовность inference. Если адрес изменился, не сканировать сеть.
- Фактический каталог Skills/MCP и расширенные DB role/RLS/effective config агрегаты: BLOCKED до подтвержденного разрешенного read-only интерфейса; не извлекать токены, не делать kubectl exec или SQL в рабочей БД. tools/list MCP может требовать authenticated session и поэтому оставлен на отдельно согласованный пакет.
- Скрипт подготовлен по известному стенду, не выполнялся и не проверялся bash -n в WSL (ограничение доступа). Перед запуском оператор может визуально проверить команды; при неизвестном контексте прекратить.
- Передать лишь ограниченный итог вывода, не сырые логи. Затем обновить реестр по доказательствам. Не повторять прошлые PASS.