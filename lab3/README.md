# Lab3 Geo Proxy

这是一个基于 FastAPI 的 GeoServer 地理服务代理项目，覆盖实验三所需的 `WMTS`、`WFS GeoJSON` 和 `统一网关` 能力，并带有基础参数校验、统一异常处理和简单瓦片缓存。

## 目录结构

```text
app/
  api/
    routes/
      health.py      # 根路径与健康检查
      proxy.py       # WMTS/WFS/网关入口
    router.py        # 总路由注册
  core/
    config.py        # 配置管理
    exceptions.py    # 上游服务异常
    handlers.py      # 统一异常处理
  schemas/
    common.py        # 请求与响应模型
  services/
    gateway.py       # 服务分发
    http_client.py   # 上游 HTTP 客户端
    parsers.py       # bbox 等参数解析
    wfs.py           # WFS 代理逻辑
    wmts.py          # WMTS 代理逻辑与简单缓存
  main.py            # FastAPI 入口
requirements.txt
.env.example
```

## 启动方式

```bash
uv pip install -r requirements.txt
uvicorn app.main:app --reload
```

如果你已经激活 `.venv`，也可以直接用：

```bash
python -m uvicorn app.main:app --reload
```

## 可直接测试的接口

```text
GET /                      根路径
GET /health                健康检查
GET /point/{x}/{y}         路径参数示例
GET /bbox                  查询参数示例
GET /wmts/{layer}/{z}/{x}/{y}
GET /wmts/metadata/{layer}
GET /wfs/geojson?typename=lab2:xiamen&bbox=117.9,24.3,118.4,24.7
GET /gateway?service=wmts&layer=lab2:xiamen&z=0&x=0&y=0
GET /gateway?service=wfs&typename=lab2:xiamen&bbox=117.9,24.3,118.4,24.7
```

## 当前实现说明

1. `WMTS` 会向 GeoServer 转发 `GetTile` 请求，并用内存缓存最近的瓦片结果，默认使用 `WebMercatorQuad`。
2. `WFS` 会向 GeoServer 转发 `GetFeature` 请求，并标准化为 `GeoJSON FeatureCollection`。
3. `Gateway` 会按 `service=wmts|wfs` 分发请求。
4. 所有请求都走统一异常处理，校验错误和上游服务错误会返回结构化 JSON。

## 建议扩展

1. 把内存缓存替换成 Redis，避免多进程或重启后缓存丢失。
2. 增加 `tests/` 目录，为代理和网关写接口测试。
3. 给 WMTS 增加 `GetCapabilities` 代理，给 WFS 增加分页与属性过滤。
4. 后续如果接入 Kafka、Flink、PostGIS，再把数据接入与分析能力拆到独立模块。
