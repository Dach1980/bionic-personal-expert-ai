# 10 — Service runtime batch results, 2026-12-04
Operator supplied output of AUDIT07 from task 07. No functional POST/inference executed.
## Evidence
- kubectl auth can-i create pods/exec: yes, exit0; confirms operator RBAC, not agent access or permission to bypass application authorization.
- kubectl get svc office-tools doc-engine cad-craft: exit0; office-tools 8080→8080, doc-engine 8000→8000, cad-craft 8080→8080.
- kubectl exec office-tools-6c6795cbcb-69q25 -- python -B -c (read JSON under /app/openapi, bounded 20 files/2MB): exit0. Actual deployed schemas documents.openapi.json, presentations.openapi.json, spreadsheets.openapi.json.
- Historical Office image digest from 05: sha256:631c26b1ae7d7964f62c0cd5783d7bcff5d5a921cb3350e7d137799e23e3cb42; not reverified in this invocation.
## Actual POST catalogue (40/40, runtime schema inventory PASS only)
Word (15): create_document, delete_document, get_document_overview, read_document_content, read_image, add_content_text, edit_content_text, delete_content_text, add_image, modify_image, apply_formatting, header_footer, page_margins, page_orientation, comments.
Excel (12): create_spreadsheet, delete_spreadsheet, read_tab, read_csv, list_tabs_in_spreadsheet, add_tab, delete_tab, edit_spreadsheet, add_content_text, delete_content_cell, create_chart, filter_tab.
PowerPoint (13): create_deck, delete_deck, add_slide, edit_slides, add_image, modify_image, insert_chart, insert_table, add_shape, read_slides, read_completedeck, read_individualslide, read_image.
All match pinned static catalogue. Nested schema and upstream models not yet inspected. Existing individual functional statuses in 08 unchanged, 16 Excel models retained; CAD nine tools runtime catalog NT. Xberg/CAD service ports only, not functional PASS. No functional calls, times not measured by operator.
## Next
Read specific nonsecret deployed model definitions for slides and sheet operations, and inspect authorized Xberg/CAD schema interfaces. No direct POST until explicit nonpersistent request consent and contract/side-effect verification. E1-B separately gated by isolated test state and consent. No config, production DB, source, model or container changes.

## 2026-12-04 — deployed nested model inventory (AUDIT07_SCHEMA)
Operator output: MODELS_FOUND=53, schema_inventory_exit=0, DONE no POST/inference/DB writes. AST read only under /app/archipelago in previously named Office pod. Model annotations, not defaults/validators or runtime execution. Documents section printed no matching model names; do not infer absence of Word models (name filter limited).

### PowerPoint
CreateDeckInput(directory:str,file_name:str,slides:list[SlideDefinition],metadata:PresentationMetadata|None). SlideDefinition layout title/title_and_content/section_header/two_content/title_only/blank; title/subtitle/notes optional-typed strings; bullets BulletContent, table TableContent, columns TwoColumnContent (nested fields still missing). CreateDeckResponse success/file_name/file_path/error. ReadSlidesInput(file_path,start,end), ReadIndividualSlideInput(file_path,slide_index), ReadCompleteDeckInput(file_path). AddSlideInput(file_path,index,layout,title,subtitle,bullets:list[str]|None). EditSlidesInput(file_path,operations:list[SlideEditOperationInput],metadata). InsertChartInput(presentation_path,slide_index,spreadsheet_path,sheet_name,data_range,chart_type bar/line/pie/area/scatter/doughnut/radar,title,position body/left/right,include_header).
14 edit discriminators confirmed in deployed source: update_slide_title(index,title), update_slide_subtitle(index,subtitle), set_bullets/append_bullets(index,placeholder body/left/right,items), clear_placeholder(index,placeholder), replace_text(search,replace,match_case), append_table(index,placeholder,rows,header), update_table_cell(index,table_idx,row,column,text), delete_slide(index), duplicate_slide(index,position after/end), set_notes(index,notes), apply_text_formatting(index,placeholder,paragraph_index,run_index,bold,italic,underline,font_size,font_color,font_name,alignment), add_hyperlink(index,placeholder,url,paragraph_index,run_index), format_table_cell(index,table_idx,row,column,bold,italic,underline,font_size,font_color,bg_color). Independent of 13 top-level PowerPoint API operations. All execution NT, delete separately gated.

### Excel — all 16 edit discriminators (confirmed deployed annotations)
| type | Fields excluding discriminator/internal regex constants |
|---|---|
| set_cell | sheet(optional-typed),cell,value |
| append_rows | sheet,rows |
| rename_sheet | sheet,new_name |
| format_cells | sheet,range,font_name,font_size,font_bold,font_italic,font_underline,font_color,fill_color,fill_pattern,horizontal_alignment,vertical_alignment,wrap_text,border_style,border_color,border_sides |
| merge_cells | sheet,range |
| unmerge_cells | sheet,range |
| set_column_width | sheet,column,width |
| set_row_height | sheet,row,height |
| freeze_panes | sheet,cell |
| add_named_range | name,sheet,range |
| delete_named_range | name |
| add_data_validation | sheet,range,validation_type,operator,formula1,formula2,allow_blank,show_error_message,error_title,error_message,show_input_message,input_title,input_message |
| add_conditional_formatting | sheet,range,rule_type,operator,formula,formula2,font_color,fill_color,font_bold,font_italic,color_scale_colors,data_bar_color,rank,percent,text |
| set_auto_filter | sheet,range |
| set_number_format | sheet,range,format |
| add_image | sheet,image_path,cell,width,height |
SheetDefinition name,headers optional-typed,rows; SheetData headers/rows; scalar cells str/int/float/bool/None. FilterCondition column,operator:FilterOperator,value; actual enum values not emitted. FilterTabResponse range,filters_applied,rows_matched,total_rows,values,headers,formulas,diagnostic,compact. Required/default semantics not established from annotations alone. No functional tests or new connector PASS; 40 top-level Office operations unchanged. Need exact nested PPTX models/defaults, isolated direct service authorization and upstream side-effect check before functional POST. No working state changes.