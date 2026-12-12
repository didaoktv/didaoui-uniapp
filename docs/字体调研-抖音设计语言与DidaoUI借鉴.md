# 抖音设计语言字体规范研究与 DidaoUI-uniapp 可借鉴项

> 调研对象：字节跳动 / 抖音（含抖音美好体、抖音开放平台规范、Semi Design、TikTok Web）字体体系
> 对照标的：`DidaoUI-uniapp` 组件库 `scss/_variables.scss`、`theme.scss` 及各组件实际用法
> 说明：组件库以 rpx 为单位，按 750 设计稿宽度折算，1px ≈ 2rpx，本文同时标注 px 等值便于对照。

## 一、结论速览

抖音的字体体系并不依赖某个"魔法字体"，而是一套**克制的规则**：系统字体优先、字号走偶数阶梯、行高锁 4px 栅格、字重只用 Regular/Medium/Bold 三档、数字粗体强调、同屏字号不超过 3 种。品牌层面的"抖音美好体（Douyin Sans）"只是标题场景的加粗黑体补充，并非正文主力。

`DidaoUI-uniapp` 的字号阶梯其实**已经基本踩在字节系的偶数阶梯上**（12/14/16/18/20/24/32），主题也已经是"抖音风纯黑系"，方向是对的。真正的差距集中在四处可低成本补齐的点：**行高未对齐 4px 栅格、字重偏重且分层过多、字体族声明了却无法真正生效、金额/序号数字未做等宽对齐**。这些是对本组件库最值得借鉴、且改动最小的部分。

## 二、抖音设计语言的字体体系

### 2.1 品牌定制字体：抖音美好体（Douyin Sans）

- 由抖音体验设计中心（抖音品牌创意中心）与方正字库联合设计，2023 年发布，面向标题/大字场景。[cite:1][cite:2][cite:4]
- 设计特征：笔画较粗的大字重、90% 大字面率、大中宫、圆弧与倒角细节，追求"清晰易读、舒展饱满"。[cite:1]
- 字库规模：收录 6763 个汉字 + 682 个数字/西文符号，覆盖 GB2312 简体中文常用字。[cite:3][cite:4]
- 授权与字重：对外开放免费商用；字体文件本身只提供**一种字重（Bold/700 级别）**，定位是标题字体而非正文。[cite:3][cite:4]
- 关键结论：抖音美好体是"**可选的标题强调字体**"，正文依然回到系统字体。它证明"抖音风"的标题是**加粗黑体（无衬线）**，而不是衬线体。

### 2.2 正文与界面字体：回归系统字体

- 抖音开放平台视觉规范明确：字体与所运行系统字体保持一致，直播小玩法仅允许使用**苹方中黑体（PingFang_Medium）与苹方常规体（PingFang_Regular）**，常用字号分 6 个等级。[cite:5]
- 抖音小程序信息流标准：**iOS 用 PingFang，Android 用系统默认字体**。[cite:6]
- 关键结论：界面字体不追求"品牌统一字体"，而是**跟随系统 + 固定字体栈**，保证各端渲染一致、可读。这与"跨端组件库"的诉求高度契合。

### 2.3 字号与行高规范

- 字号使用**偶数数字，最小 10px、最大 24px，中间以 2px 为单位递增**；图文正文建议 18px。[cite:6]
- **同一页面最多同时出现 3 种字号**，字号变化要有节奏。[cite:6]
- 行高：每种字号对应**固定行高数值**，且行高统一对齐 **4px 栅格**（4 的倍数），用于多行排版的稳定节奏。[cite:6]

### 2.4 字重规范

- 明确只用三种字重：**普通 Regular、中粗 Medium、粗 Bold**。[cite:6]
- iOS 端：正文 Regular，大/小标题、粗体数字、需要强调处用 Medium；Android 端对应强调用 Bold。[cite:6]
- 关键结论：**正文字重是 Regular（400），而非中黑**；强调依赖 Medium/Bold 而非随意加粗到 700/800/900。

### 2.5 字节系设计系统对照（可验证的字号/行高/字重阶梯）

同为字节系、可公开核查的两套系统，给出了抖音字号阶梯的"精确落地版"：

**Semi Design**（GitHub 组织即为 `DouyinFE`）字号与行高为一一绑定，字重只有 200/400/600 三档，字体栈为 Inter + PingFang SC + Microsoft YaHei 等系统回退链。[cite:8][cite:9]

| 层级 | 字号 | 绑定行高 | 行高/字号 |
|------|------|----------|-----------|
| small | 12px | 16px | 1.33 |
| regular（正文） | 14px | 20px | 1.43 |
| header-6 | 16px | 22px | 1.375 |
| header-5 | 18px | 24px | 1.33 |
| header-4 | 20px | 28px | 1.40 |
| header-3 | 24px | 32px | 1.33 |
| header-2 | 28px | 40px | 1.43 |
| header-1 | 32px | 44px | 1.375 |

**Arco Design**（同字节）：主字号 14px、默认行高 1.4 倍、最小可识别字号 12px、字体层级建议 3–5 种、字号差保持 2–4px。[cite:7]

**TikTok Web 实际 token**：字体栈以系统无衬线（`-apple-system` 等）为主，字重仅 400/500/600 三档；正文 15px/400/22，强调 15px/600/22，标题 16px/600/22，展示 18px/600/24 与 24px/600/32；画布为纯黑 `#000`。[cite:10]

> 交叉验证：Semi、Arco、TikTok 三方在"**主字号 14px、行高约 1.4、字重 400/600 两档为主、字号偶数阶梯**"上高度一致，可作为抖音体系字体规则的可靠结论。[cite:7][cite:8][cite:10]

## 三、DidaoUI-uniapp 字体现状核查

### 3.1 现有 token

| Token | 值（rpx） | px 等值 | 字重 | 行高（比值） |
|-------|-----------|---------|------|--------------|
| display | 64 | 32 | 900 | 1.1 |
| h1 | 48 | 24 | 800 | 1.15 |
| h2 | 40 | 20 | 800 | 1.2 |
| h3 | 36 | 18 | 700 | 1.3 |
| h4 | 32 | 16 | 700 | 1.4 |
| body | 28 | 14 | 500 | 1.6 |
| lead | 32 | 16 | 500 | 1.7 |
| caption | 24 | 12 | 500 | 1.5 |
| overline | 20 | 10 | 500 | 1.4 |
| mono | 28 | 14 | 600 | 1.6 |

字体族声明：`display` 为 `"Playfair Display", serif`（衬线）；`heading/body/mono` 均为 `"Noto Sans SC", sans-serif`。

### 3.2 实地核查发现

1. **字体族声明未真正生效**：库内只有 `iconfont` 打了 `@font-face`，未打包任何正文字体。`"Noto Sans SC"`、`"Playfair Display"` 未加载、也无系统级回退链，最终各端回退到浏览器/系统默认字体，跨端渲染不可控。
2. **`mono` token 名不副实**：`$dd-font-mono` 被映射到 `"Noto Sans SC", sans-serif`，并非等宽字体，单号/流水号/金额不会对齐。
3. **行高是比值而非固定值**：如 body 1.6 → 14×1.6=22.4px，不落在 4px 栅格上；跨组件混排时基线不稳。
4. **字重偏重、层级过多**：body 默认 500（业界正文字重通常 400），h1/h2 用了 800、display 用 900。安卓/系统自带中文字体多无 800/900 字重，会被算法伪造加粗，笔画发糊。
5. **排版未集中管理**：`_mixins.scss` 无任何字体 mixin；组件内散落 `font-size: Nrpx` 硬编码（15+ 文件、40+ 处），`dd-text` 默认字号 15 也不在偶数阶梯上。
6. **数字等宽仅局部覆盖**：全库仅 `dd-count-down`、`dd-progress` 两处用了 `font-variant-numeric: tabular-nums`；而 `dd-price`、`dd-bill-detail`、`dd-goods-card`、`dd-cart-bar`、`dd-order-list` 等**金额展示组件均未做等宽数字对齐**。

### 3.3 已对齐、应保持的部分（正向结论）

- **字号阶梯已基本落在字节系偶数阶梯上**：10/12/14/16/18/20/24/32 与 Semi 的 12/14/16/18/20/24/32 序列吻合，仅缺 28px 一档，方向正确。[cite:8]
- **主题已是"抖音风纯黑系"**，与 TikTok 纯黑画布 `#000` 的视觉方向一致。[cite:10]
- `rpx` 偶数换算的底子好，改造成本低。

## 四、可借鉴项与落地建议

### 借鉴项 1：行高改为固定值并对齐 4px 栅格（优先级 P0）

- 抖音做法：每种字号绑定固定行高，且为 4 的倍数。[cite:6][cite:9]
- 现状：用比值，22.4px 这类非 4 倍数行高普遍存在。
- 建议：在 `_variables.scss` 为每档字号补一个固定行高 token（rpx，2 的倍数即对齐 4px/2），示例对齐 Semi 比例后折算：body 14px→行高 22px（44rpx），h3 18px→24px（48rpx），h2 20px→28px（56rpx），h1 24px→32px（64rpx）。组件排版统一引用"字号+行高"成对使用。
- 收益：跨组件多行文本基线稳定，卡片/列表行高可预测，契合本库对紧凑 UI 的诉求。

### 借鉴项 2：字重收口到 400 / 500 / 600 三档（优先级 P0）

- 抖音做法：只用 Regular/Medium/Bold，正文 Regular。[cite:6] Semi 仅 200/400/600。[cite:8]
- 现状：body 500、标题 700/800、display 900，层级过密且偏重。
- 建议：正文改 400；次级强调 500；标题/金额强调 600。删除 800/900（如需超粗标题，作为"可选标题字体"单独提供，不进入默认 token）。
- 收益：避免安卓伪加粗糊字；与系统字重档位一一对应，渲染稳定。

### 借鉴项 3：字体族改为"系统字体栈 + 应用根节点统一设置"（优先级 P0）

- 抖音做法：跟随系统字体，iOS PingFang、Android 系统默认，配固定字体栈。[cite:5][cite:6] Semi 回退链为 Inter → PingFang SC → Microsoft YaHei → 系统 sans。[cite:8]
- 现状：声明了未打包、无回退链的中文字体，实际各端回退不可控。
- 建议：把 `heading/body/mono` 字体栈改为跨端系统栈，例如：
  `-apple-system, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif`
  并在应用根（App / page）设置一次 `font-family`，组件继承，无需逐组件重复。
- 收益：iOS/Android/小程序渲染一致，去掉无效声明，减少体积与心智负担。

### 借鉴项 4：`display` 去掉衬线，改"加粗无衬线"（优先级 P1）

- 抖音做法：品牌标题字体抖音美好体是**加粗黑体（无衬线）**，不是衬线体。[cite:1][cite:3]
- 现状：`display` 用 `"Playfair Display", serif`，与"抖音风纯黑系"主题气质冲突。
- 建议：`display` 改回系统无衬线并加重（600）；若确需品牌感，可**可选**内置抖音美好体（开源免费商用[cite:3][cite:4]）作为标题字体，并用 `font-display: swap` + 系统栈兜底。是否内置需权衡包体，见第六节。
- 收益：视觉调性与主题一致，去掉一个"永远加载不到"的字体声明。

### 借鉴项 5：金额/序号等数字启用等宽对齐（优先级 P0，业务强相关）

- 抖音做法：强调"粗体数字"，数字作为独立视觉元素对待。[cite:6]
- 现状：仅 2 个组件做了 `tabular-nums`，金额组件都没有。
- 建议：对 `dd-price`、`dd-bill-detail`、`dd-goods-card`、`dd-cart-bar`、`dd-order-list` 及一切价格/时长/数量展示，统一加 `font-variant-numeric: tabular-nums;`；单号/流水号等编码保留 `mono` 语义但改映射到真等宽栈（如 `ui-monospace, "SF Mono", Menlo, Consolas, monospace`）。
- 收益：账单、价目、订单列表数字竖向对齐，收银/对账场景读错率显著下降（与本库"金额口径敏感"的定位直接相关）。

### 借鉴项 6：以 mixin 收口排版，修掉散落硬编码（优先级 P1）

- 抖音/Semi 做法：以 `font-size-*` mixin 把"字号+行高+字重+字体族"一次性绑定。[cite:9]
- 现状：无字体 mixin，40+ 处硬编码字号，`dd-text` 默认 15 不在阶梯上。
- 建议：在 `_mixins.scss` 增加成对 mixin（如 `dd-text-body` / `dd-text-title` 等），内部引用 token；`dd-text` 默认档位改为 body（28rpx/14px）；逐步替换硬编码。
- 收益：一处改、处处生效；后续调字号/行高不必全库搜替换（符合本库"token 化、禁硬编码"的既定规范）。

### 借鉴项 7：补一档 28px 并补充"同屏≤3–4 种字号"的使用守则（优先级 P2）

- 抖音规定同屏最多 3 种字号。[cite:6] DidaoUI 恰好缺 28px（56rpx）一档。
- 建议：补 `h2.5`/或扩展 h 阶梯到 28px；在文档写明"常规页面建议 ≤3–4 档字号"的用法约束，避免字号滥用。
- 收益：阶梯完整、避免层级堆叠。

## 五、不建议照搬 / 需权衡

- **不建议全库切换抖音美好体为正文**：其只有一种超粗字重，定位标题，正文可读性和字重层级不足。[cite:3][cite:4]
- **不建议内置品牌字体到组件库默认包**：会增大包体、且小程序对自定义字体加载有性能与时机约束；建议按需可选，而非默认。
- **不建议保留 Playfair 衬线 display**：与"抖音风纯黑"主题冲突，除非有明确的排版风格需求。
- **rpx 与 px 的换算**：抖音规范是 px 口径，本库是 rpx；借鉴时以"偶数、2 的倍数、对齐 4px/2"为原则折算，不要直接抄 px 数值。

## 六、落地优先级清单

| 优先级 | 动作 | 影响面 | 改动量 |
|--------|------|--------|--------|
| P0 | 行高改固定值并对齐 4px 栅格 | 全库排版节奏 | 改 `_variables.scss` + 组件引用 |
| P0 | 字重收口 400/500/600，去 800/900 | 全库文本观感、安卓渲染 | 改 token 值 |
| P0 | 字体族换跨端系统栈 + 根节点统一设置 | 跨端一致性 | 改 token + 根样式 |
| P0 | 金额/序号数字启用 `tabular-nums` | 账单/价目/订单 | 改 5+ 金额组件 |
| P1 | `display` 去衬线改加粗无衬线 | 标题气质 | 改 1 处 token |
| P1 | 增加排版 mixin、修 `dd-text` 默认档位、替换硬编码 | 可维护性 | 中量改造 |
| P2 | 补 28px 档 + 写明同屏字号守则 | 阶梯完整性/使用规范 | 小幅 |

## Sources

- [cite:1] [方正字库 · 抖音美好体定制字体案例](https://www.foundertype.com/index.php/FontofMade/caseDetail/id/46.html)
- [cite:2] [方正字库 · 抖音美好体，相信美好的力量](https://www.foundertype.com/index.php/News/newsdetails/id/137)
- [cite:3] [Kntuk · 抖音美好体 DOUYINSANS（Bold 700 / 6763 汉字 / 免费商用）](https://kntuk.com/font/101039-douyinsans)
- [cite:4] [字相 · 抖音美好体 Douyin Sans（2023 / 字节跳动 / 仅常规字重）](https://zixiangfont.com/fonts/douyin-sans/)
- [cite:5] [抖音开放平台 · 视觉规范（PingFang_Medium/Regular，6 个字号等级）](https://developer.open-douyin.com/m/docs/resource/zh-CN/interaction/design/design/vision)
- [cite:6] [抖音开放平台 · 小程序信息流体验设计标准（字号/行高/字重规则）](https://partner.open-douyin.com/docs/resource/zh-CN/mini-app/open-capacity/flow-entrance/toutiao/recommend/feed-spec)
- [cite:7] [Arco Design · 样式指南（主字号 14px / 行高 1.4 / 最小 12px）](https://arco.design/docs/spec/style-guideline)
- [cite:8] [Semi Design · variables.scss（字号阶梯 / 字重 / 字体栈）](https://raw.githubusercontent.com/DouyinFE/semi-design/main/packages/semi-theme-default/scss/variables.scss)
- [cite:9] [Semi Design · _font.scss（字号↔行高绑定 mixin）](https://raw.githubusercontent.com/DouyinFE/semi-design/main/packages/semi-theme-default/scss/_font.scss)
- [cite:10] [TikTok Design System · shadcn（9 个 type token / 字重 400–600 / 纯黑画布）](https://www.shadcn.io/design/tiktok)
