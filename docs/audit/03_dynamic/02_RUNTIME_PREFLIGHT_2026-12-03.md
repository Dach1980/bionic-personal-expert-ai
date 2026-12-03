# 02 — Runtime preflight, 2026-12-03

Задание [02](../tasks/02_DYNAMIC_AUDIT_PREPARATION_2026-12-03.md), [реестр](../REMAINING_RESEARCH_CHECKLIST.md). Повторена только диагностика доступности, не исторические функциональные испытания.

| Проверка (PowerShell) | Фактический результат | Статус |
|---|---|---|
| $PSVersionTable.PSVersion; Test-Path D:/Projects | 7.6.9; True | PASS доступности |
| Get-Command git,wsl,docker,kubectl,lms | Все найдены | PASS наличия CLI |
| git --version | 2.46.0.windows.1, exit 0 | PASS |
| wsl --list --verbose | Wsl/E_ACCESSDENIED, exit -1 | BLOCKED |
| docker version --format client/server | 29.9.3, отказ Docker config и named pipe, exit 1 | BLOCKED Engine |
| kubectl version --client | v1.36.1, Kustomize v5.8.1, exit 0 | PASS CLI only |
| К8s kubeconfig/context | В WSL недоступны, альтернативный кластер не опрашивался | BLOCKED |
| Get-Process | Docker Desktop 5, backend 2, build 1, docker-agent 1, LM Studio 6 | PASS наличия процессов, не readiness |
| GET 127.0.0.1:8000/health | HTTP 200 | PASS HTTP, идентичность сервиса не доказана |
| GET 127.0.0.1:30000/ (без redirect follow) | HTTP 302 | PASS доступности входа, не auth/ready |
| GET 127.0.0.1:1234/v1/models | transport failure | BLOCKED текущего endpoint |
| Runtime registry, cron, pod readiness/digests, агрегаты логов | Нет доступа к разрешенному кластеру | BLOCKED |

HTTP 302 уточнен повторным безопасным запросом со SkipHttpErrorCheck; PowerShell сообщил максимальное число перенаправлений, статус получен без перехода. Тела, заголовки авторизации и адрес перенаправления не выводились. Исторический LM endpoint из WSL не проверялся Windows-запросом. Не считать отказ доступа неисправностью.

## Уточнение CAD
Локальный snapshot Bionic: backend.rs:24–33 перечисляет восемь upstream tools, main.rs:43 добавляет open_cadcraft. Всего девять имен: open_cadcraft, command_line, script, execute, list_commands, inspect_drawing, query_entities, render, cancel. Фактический runtime tools/list BLOCKED. Доказательство: crates/dagger-pipeline/cad-craft-mcp-app/src/{backend,main}.rs. Это не новый функциональный PASS.

## Следующий шаг
[Единый операторский пакет](03_WSL_DIAGNOSTIC_PACKAGE_2026-12-03.md); [программа T01–T17](04_FUNCTIONAL_TEST_PACKAGES_2026-12-03.md). Не запускать модель, создавать диалоги, тестовые объекты, менять БД или контейнеры до отдельного согласования. Состояние локальных репозиториев не менялось.