"""重建 CSV、HTML 和 XLSX 清单。"""
import os
from export_drivers import ROOT, BRAND_CN, TYPE_CN as TYPE, load_models, main

main()
models = [dict(brand=r[0], type=r[3], year=int(r[6])) for r in load_models()]

# ============ 3. XLSX 统计清单 ============
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter

wb = Workbook()
ws = wb.active
ws.title = '型号统计'

# 统计品牌
brand_count = {}
for m in models:
    brand_count[m['brand']] = brand_count.get(m['brand'], 0) + 1
brand_sorted = sorted(brand_count.items(), key=lambda x: -x[1])

headers = ['品牌', '中文名', '机型数', '占比']
ws.append(headers)
for i, h in enumerate(headers, 1):
    c = ws.cell(row=1, column=i)
    c.font = Font(bold=True, color='FFFFFF')
    c.fill = PatternFill('solid', fgColor='B4450F')
    c.alignment = Alignment(horizontal='center')

total = len(models)
for b, cnt in brand_sorted:
    ws.append([b, BRAND_CN.get(b, ''), cnt, f'{cnt/total*100:.1f}%'])

# 总统计行
ws.append([])
ws.append(['合计', '', total, '100%'])
last = ws.max_row
for col in range(1, 5):
    ws.cell(row=last, column=col).font = Font(bold=True)

# 按年份
ws2 = wb.create_sheet('年份统计')
ws2.append(['年份', '机型数'])
year_count = {}
for m in models:
    year_count[m['year']] = year_count.get(m['year'], 0) + 1
for y in sorted(year_count):
    ws2.append([y, year_count[y]])

# 按类型
ws3 = wb.create_sheet('类型统计')
ws3.append(['类型', '机型数'])
type_count = {}
for m in models:
    type_count[TYPE.get(m['type'],m['type'])] = type_count.get(TYPE.get(m['type'],m['type']), 0) + 1
for t, c in sorted(type_count.items(), key=lambda x: -x[1]):
    ws3.append([t, c])

xlsx_path = os.path.join(ROOT, '打印机型号统计清单.xlsx')
wb.save(xlsx_path)
print(f'XLSX 完成 -> {xlsx_path}')
print(f'\n共重建 {len(models)} 款机型数据')
