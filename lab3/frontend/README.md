# Lab3 WebGIS Frontend

独立前端项目，和 FastAPI 后端分离，默认对接：

- 后端：`http://127.0.0.1:8000`
- WMTS 代理：`/wmts/{layer}/{z}/{x}/{y}`
- WFS GeoJSON 代理：`/wfs/geojson?typename=...&bbox=...`

## 启动

```powershell
cd frontend
npm install
npm run dev
```

浏览器访问 `http://127.0.0.1:5173`。

## 已实现功能

- OSM 底图
- GeoServer WMTS 瓦片图层
- 基于后端代理的 WFS GeoJSON 动态加载
- 图层显隐与透明度控制
- 距离/面积量测
- 点击要素属性查看
- BBOX 框选查询与结果高亮
- 后端健康检查与数据刷新

## 环境变量

见 `.env.development` 和 `.env.production`：

- `VITE_API_BASE_URL`：FastAPI 基础地址
- `VITE_GEOSERVER_LAYER`：默认图层名，如 `lab2:xiamen`
- `VITE_DEFAULT_CENTER_LON` / `VITE_DEFAULT_CENTER_LAT`：默认中心点
- `VITE_DEFAULT_ZOOM`：默认缩放级别
