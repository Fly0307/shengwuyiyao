(function bootstrap() {
  if (typeof AMap === "undefined") {
    console.error(
      "AMap 未加载：请检查 maps 脚本是否成功加载、key/securityJsCode 是否正确"
    );
    return;
  }
  if (typeof Loca === "undefined") {
    console.error("Loca 未加载：请检查 loca 脚本是否成功加载、key 是否正确");
    return;
  }
})();

// ======================== 1) 初始化地图 ========================
var map = new AMap.Map("map", {
  zoom: 10.5,
  showLabel: false,
  viewMode: "3D",
  center: [121.38, 31.12],
  mapStyle: "amap://styles/dark",
});

map.addControl(new AMap.ToolBar());
map.addControl(new AMap.Scale());

// ======================== 1.1) 恢复行政区边界：闵行区 ========================
var minhangBoundaryPolygons = [];

function loadMinhangBoundary() {
  if (minhangBoundaryPolygons.length) {
    map.remove(minhangBoundaryPolygons);
    minhangBoundaryPolygons = [];
  }

  var districtSearch = new AMap.DistrictSearch({
    level: "district",
    extensions: "all",
    subdistrict: 0,
    showbiz: false,
  });

  districtSearch.search("310112", function (status, result) {
    if (
      status !== "complete" ||
      !result ||
      !result.districtList ||
      !result.districtList.length
    ) {
      console.error("闵行区边界加载失败：", status, result);
      return;
    }

    var district = result.districtList[0];
    var boundaries = district.boundaries;

    if (!boundaries || !boundaries.length) {
      console.warn("闵行区无 boundaries 数据：", district);
      return;
    }

    boundaries.forEach(function (path) {
      var polygon = new AMap.Polygon({
        path: path,
        strokeColor: "#4fa3ff",
        strokeWeight: 2,
        strokeOpacity: 0.95,
        fillColor: "#5dade2",
        fillOpacity: 0.2,
        zIndex: 10,
        bubble: true,
      });
      minhangBoundaryPolygons.push(polygon);
    });

    map.add(minhangBoundaryPolygons);
    map.setFitView(minhangBoundaryPolygons, false, [40, 40, 40, 40]);

    console.log(
      "✅ 闵行区行政边界加载完成，边界段数:",
      minhangBoundaryPolygons.length
    );
  });
}

loadMinhangBoundary();

// ======================== 2) 全局状态 ========================
var currentMode = "output"; // output=产值(万元), insured=社保人数(人), count=企业数量(家)

// ======================== 3) DOM：Tooltip / Legend ========================
var tooltipEl = document.getElementById("tooltip");
var customLegendEl = document.getElementById("customLegend");

if (!tooltipEl) console.warn("#tooltip 未找到，Tooltip 将不可用");
if (!customLegendEl) console.warn("#customLegend 未找到，Legend 将不可用");

// ======================== 4) 数据源（生物药统计点位，产值单位：万元） ========================
var geoData = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { 区域名称: "虹桥镇", 企业数量: 0, 产值: 0, 社保人数: 0 },
      geometry: { type: "Point", coordinates: [121.38381, 31.17436] },
    },
    {
      type: "Feature",
      properties: {
        区域名称: "华漕镇",
        企业数量: 3,
        产值: 111536.6,
        社保人数: 340,
      },
      geometry: { type: "Point", coordinates: [121.262456, 31.242968] },
    },
    {
      type: "Feature",
      properties: {
        区域名称: "江川路街道",
        企业数量: 1,
        产值: 90255.5,
        社保人数: 584,
      },
      geometry: { type: "Point", coordinates: [121.422902, 31.014453] },
    },
    {
      type: "Feature",
      properties: { 区域名称: "临港浦江园", 企业数量: 0, 产值: 0, 社保人数: 0 },
      geometry: { type: "Point", coordinates: [121.5068, 31.0782] },
    },
    {
      type: "Feature",
      properties: { 区域名称: "马桥镇", 企业数量: 0, 产值: 0, 社保人数: 0 },
      geometry: { type: "Point", coordinates: [121.360031, 31.03418] },
    },
    {
      type: "Feature",
      properties: { 区域名称: "梅陇镇", 企业数量: 0, 产值: 0, 社保人数: 0 },
      geometry: { type: "Point", coordinates: [121.4105, 31.1287] },
    },
    {
      type: "Feature",
      properties: {
        区域名称: "闵开发",
        企业数量: 2,
        产值: 312253.844,
        社保人数: 1850,
      },
      geometry: { type: "Point", coordinates: [121.360973, 31.001257] },
    },
    {
      type: "Feature",
      properties: {
        区域名称: "浦江镇",
        企业数量: 1,
        产值: 124427.3,
        社保人数: 221,
      },
      geometry: { type: "Point", coordinates: [121.51838, 31.07995] },
    },
    {
      type: "Feature",
      properties: { 区域名称: "七宝镇", 企业数量: 0, 产值: 0, 社保人数: 0 },
      geometry: { type: "Point", coordinates: [121.36761, 31.13053] },
    },
    {
      type: "Feature",
      properties: { 区域名称: "莘庄工业区", 企业数量: 0, 产值: 0, 社保人数: 0 },
      geometry: { type: "Point", coordinates: [121.38901, 31.07972] },
    },
    {
      type: "Feature",
      properties: { 区域名称: "莘庄镇", 企业数量: 0, 产值: 0, 社保人数: 0 },
      geometry: { type: "Point", coordinates: [121.37901, 31.09853] },
    },
    {
      type: "Feature",
      properties: { 区域名称: "吴泾镇", 企业数量: 0, 产值: 0, 社保人数: 0 },
      geometry: { type: "Point", coordinates: [121.4689, 31.0512] },
    },
    {
      type: "Feature",
      properties: { 区域名称: "新虹街道", 企业数量: 0, 产值: 0, 社保人数: 0 },
      geometry: { type: "Point", coordinates: [121.3368, 31.2259] },
    },
    {
      type: "Feature",
      properties: {
        区域名称: "颛桥镇",
        企业数量: 1,
        产值: 26667.5,
        社保人数: 416,
      },
      geometry: { type: "Point", coordinates: [121.42891, 31.06772] },
    },
    {
      type: "Feature",
      properties: {
        区域名称: "紫竹高新区",
        企业数量: 1,
        产值: 29023.298,
        社保人数: 170,
      },
      geometry: { type: "Point", coordinates: [121.45792, 31.017133] },
    },
  ],
};

var loca = new Loca.Container({ map });

var pl = new Loca.PointLayer({
  zIndex: 999,
  opacity: 0.9,
  blend: "normal",
});

// 颜色梯度（8级）
var colors = [
  "rgba(240,248,255,0.85)",
  "rgba(224,237,255,0.85)",
  "rgba(191,219,255,0.85)",
  "rgba(150,197,255,0.85)",
  "rgba(100,160,255,0.85)",
  "rgba(50,120,255,0.85)",
  "rgba(20,80,220,0.85)",
  "rgba(0,50,180,0.85)",
];
// ======================== 5) 固定阈值分档（按你的规范） ========================
var currentBins = null;

// 你原本的 colors（8 个）保留；这里做“按模式取用”
// colors[0] 低 -> colors[7] 高
function getMetricKeyByMode() {
  if (currentMode === "output") return "产值";
  if (currentMode === "insured") return "社保人数";
  return "企业数量";
}

// 固定阈值：breaks = 递增边界；level = 0..(n-1)
function getFixedBinsByMode() {
  if (currentMode === "count") {
    // 3 档：<5 / 5-10 / >10
    // 用 breaks 表示区间：[b[i], b[i+1])
    // 我们想要：<5 -> level0；5-10 -> level1；>10 -> level2
    // 令 breaks: [0,5,11, Infinity] (11 起归到 >10)
    return {
      metricKey: "企业数量",
      breaks: [0, 5, 11, Infinity],
      labels: ["< 5家", "5–10家", "> 10家"],
      levels: 3,
      // 颜色用 3 个：低/中/高（从原 8 色里取）
      palette: [colors[1], colors[4], colors[7]],
      // radius 归一 max（给一个合理 max）
      vmax: 12,
    };
  }

  if (currentMode === "insured") {
    // 7 档（你给的）
    // 1500-1750, 1250-1500, 1000-1250, 750-1000, 500-750, 250-500, <250
    // breaks 递增： [0,250,500,750,1000,1250,1500,1750, Infinity]
    return {
      metricKey: "社保人数",
      breaks: [0, 250, 500, 750, 1000, 1250, 1500, 1750, Infinity],
      // labels 从高到低展示（图例时再反转）
      labels: [
        "1500–1750人",
        "1250–1500人",
        "1000–1250人",
        "750–1000人",
        "500–750人",
        "250–500人",
        "< 250人",
      ],
      levels: 7,
      // 7 色：从 8 色里去掉一个中间色（你也可以换别的组合）
      palette: [
        colors[0],
        colors[1],
        colors[2],
        colors[3],
        colors[4],
        colors[5],
        colors[7],
      ],
      vmax: 1750,
    };
  }

  // output：产值 8 档（你给的）
  // ≥210000, 180000-210000, 150000-180000, 120000-150000, 90000-120000,
  // 60000-90000, 30000-60000, <30000
  return {
    metricKey: "产值",
    breaks: [0, 30000, 60000, 90000, 120000, 150000, 180000, 210000, Infinity],
    labels: [
      "≥ 210000万",
      "180000–210000万",
      "150000–180000万",
      "120000–150000万",
      "90000–120000万",
      "60000–90000万",
      "30000–60000万",
      "< 30000万",
    ],
    levels: 8,
    palette: colors.slice(), // 8 色全用
    vmax: 210000,
  };
}

function computeBins() {
  currentBins = getFixedBinsByMode();
  return currentBins;
}

// 给值 -> level（0..levels-1），level 越大越“高”
function levelByValue(v) {
  if (!currentBins) computeBins();
  if (!Number.isFinite(v)) v = 0;

  var b = currentBins.breaks;

  // 找到区间 [b[i], b[i+1])
  for (var i = 0; i < b.length - 1; i++) {
    if (v >= b[i] && v < b[i + 1]) {
      // i=0 是最底档，i 越大越高
      return Math.max(0, Math.min(currentBins.levels - 1, i));
    }
  }
  return currentBins.levels - 1;
}

// 文案格式（统一用 “–”/“≥”/“<”）
function formatLegendLabel(iFromHigh, bins) {
  // iFromHigh：0 表示最高档，1 次高...
  if (currentMode === "count") {
    // labels 已经是从低到高对应？我们直接按阈值生成更稳
    if (iFromHigh === 0) return "> 10家";
    if (iFromHigh === 1) return "5–10家";
    return "< 5家";
  }
  if (currentMode === "insured") {
    // 你给的是从高到低（7 档）
    return bins.labels[iFromHigh];
  }
  // output：从高到低（8 档）
  return bins.labels[iFromHigh];
}

function getRadiusScaleFactor() {
  var zoom = map.getZoom();
  return Math.max(0.6, Math.min(2.0, 1.2 + (10.5 - zoom) * 0.3));
}

function getStyleByMode() {
  computeBins();

  var key = getMetricKeyByMode();
  var scaleFactor = getRadiusScaleFactor();
  var vmax = currentBins.vmax || 1;

  return {
    unit: "meter",
    radius: (index, f) => {
      var p = (f && f.properties) || {};
      var v = +p[key] || 0;

      // 半径仍保持 600~1500m，按 vmax 归一
      var baseRadius = 600 + Math.min(900, (v / vmax) * 900);
      return Math.max(600, Math.min(1500, baseRadius)) * scaleFactor;
    },
    color: (index, f) => {
      var p = (f && f.properties) || {};
      var v = +p[key] || 0;
      var lv = levelByValue(v); // 低->高
      // lv 映射到 palette（低->高）
      return (
        currentBins.palette[lv] ||
        currentBins.palette[currentBins.palette.length - 1]
      );
    },
    borderWidth: 0,
    blurRadius: -1,
  };
}

function buildVisibleGeoData() {
  return {
    type: "FeatureCollection",
    features: geoData.features.filter((f) => {
      var p = f.properties || {};

      if (currentMode === "output") {
        return (+p["产值"] || 0) > 0;
      }
      if (currentMode === "insured") {
        return (+p["社保人数"] || 0) > 0;
      }
      if (currentMode === "count") {
        return (+p["企业数量"] || 0) > 0;
      }
      return false;
    }),
  };
}

// 绑定数据源 + 加入容器 + 开始渲染
pl.setSource(
  new Loca.GeoJSONSource({
    data: buildVisibleGeoData(),
  })
);

pl.setStyle(getStyleByMode());
loca.add(pl);

// ✅ 启动 Loca 渲染循环
loca.animate.start();

// 动画（可选）
pl.addAnimate({
  key: "radius",
  value: [0, 1],
  duration: 1200,
  easing: "ElasticOut",
});
pl.show(600);

// ======================== 6) Tooltip ========================
function hideTooltip() {
  if (!tooltipEl) return;
  tooltipEl.classList.remove("show");
}

function showTooltip(e, feat) {
  if (!tooltipEl || !feat || !feat.properties) return;
  tooltipEl.innerHTML = `
    <strong>${feat.properties["区域名称"]}</strong><br/>
    企业数：${feat.properties["企业数量"]} 家<br/>
    产值：${(+feat.properties["产值"] || 0).toFixed(1)} 万元<br/>
    社保人数：${feat.properties["社保人数"]} 人
  `;
  tooltipEl.classList.add("show");
  tooltipEl.style.left = e.clientX + 10 + "px";
  tooltipEl.style.top = e.clientY + 10 + "px";
}

// ======================== 7) Legend ========================
function getLegendCircleSize(level) {
  return 10 + level * 3;
}

function updateLegend() {
  if (!customLegendEl) return;
  var legendTitle = customLegendEl.querySelector(".legend-title");
  var legendItems = customLegendEl.querySelector(".legend-items");
  if (!legendTitle || !legendItems) return;

  computeBins();

  var title;
  if (currentMode === "output") title = "产值热力（单位：万元）";
  else if (currentMode === "insured") title = "社保人数热力（单位：人）";
  else title = "企业数量热力（单位：家）";
  legendTitle.textContent = title;

  // 从高到低
  var n = currentBins.levels;
  var html = "";
  for (var i = 0; i < n; i++) {
    var levelHighToLow = n - 1 - i; // 颜色 level：低->高，所以这里反一下取颜色
    var label = formatLegendLabel(i, currentBins);
    var size = getLegendCircleSize(levelHighToLow);

    html += `
      <div class="legend-item">
        <div class="legend-circle"
          style="width:${size}px;height:${size}px;background:${currentBins.palette[levelHighToLow]};"></div>
        <span class="legend-label">${label}</span>
      </div>
    `;
  }
  legendItems.innerHTML = html;
}

updateLegend();

// ======================== 8) 交互：mousemove + zoom ========================
map.on("mousemove", (e) => {
  const feat = pl.queryFeature(e.pixel.toArray());
  if (feat) showTooltip(e, feat);
  else hideTooltip();
});

map.on("zoomend", function () {
  pl.setStyle(getStyleByMode());
});

// ======================== 9) 模式切换按钮 ========================
document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", function () {
    const newMode = this.getAttribute("data-mode");
    if (!newMode || newMode === currentMode) return;

    document
      .querySelectorAll(".mode-btn")
      .forEach((b) => b.classList.remove("active"));
    this.classList.add("active");

    currentMode = newMode;
    pl.setSource(
      new Loca.GeoJSONSource({
        data: buildVisibleGeoData(),
      })
    );

    pl.setStyle(getStyleByMode());
    updateLegend();
  });
});

console.log(
  "✅ 地图初始化完成：行政区边界 + Loca 点图层已加载（若仍白屏请看控制台报错）"
);
