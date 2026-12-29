# 南昌旅行地图生成器

沿用 2026-09-ningxia-lanzhou 的独立 Python / Leaflet 生成器与 JSON 数据结构，针对单城旅行把地图日期筛选直接放在首页。保留城市详细弹窗、餐厅导航、每日行程、住宿、预算和打印功能。

运行（旅行目录内）：
```sh
python3 web-renderer/scripts/generate.py tripData.json index.html
```

未知餐厅坐标保持 p=null，不虚构标点；路线虚线仅表示到访顺序（不是实际道路）。底图需联网，日期筛选、行程及导航文字在 Leaflet 加载失败时仍可使用。
