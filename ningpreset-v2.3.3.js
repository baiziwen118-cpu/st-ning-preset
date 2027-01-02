(function () {
  'use strict';

  const VERSION = '2.3.3';
  const ALL_THEMES = ['glass-dark', 'glass-ice', 'glass-ios26', 'dark', 'light'];
  const GLASS_THEMES = ['glass-dark', 'glass-ice', 'glass-ios26'];
  const CUSTOM_FONT_LINK_ID = 'nnpr-custom-font-link';
  const CUSTOM_FONT_STYLE_ID = 'nnpr-custom-font-style';
  const CUSTOM_CSS_STYLE_ID = 'nnpr-custom-css-style';

  // 宁宁全家桶通用公共字体库协议（全系列插件统一常量）
  const SHARED_FONT_DB_NAME = 'ning_shared_fonts_db';
  const SHARED_FONT_STORE_NAME = 'fonts';
  const SHARED_FONT_ACTIVE_KEY = 'ning_shared_font_active_v1';
  const SHARED_FONT_SYNC_EVENT = 'ning:shared-font-changed';
  const PLUGIN_SOURCE_ID = 'nnpreset';
  const LEGACY_FONT_DB_NAME = '';

  const CHANGELOG = [
    {
      ver: '2.3.3',
      date: '2027-01-02',
      items: [
        '修复：点击「本地/共享字体」尚无选中字体时不再被瞬移弹回系统默认，且空 localFontId 不再反复触发数据库重读',
        '修复：命中已加载共享字体缓存时补触发样式重应用，切换回来即刻生效',
        '修复：删除当前正在使用的共享字体后不再自动拿列表中第一款字体顶包，直接保持空选退回系统默认显示',
        '优化：全局 <select> 代理按钮补齐继承 background/color/border/borderRadius，场景卡等自定义底色边框下拉保持原貌',
      ],
    },
    {
      ver: '2.3.2',
      date: '2027-01-02',
      items: [
        '💬 线团顶栏升级两行布局 + 自绘全宽对话切换弹窗（openXiantuanSessionPickerModal）：对话名独占整行宽度翻倍，彻底告别手机上被挤成 3 个字且点不开的问题',
        '🛡️ 全插件「通用原生 <select> 自动接管器」（upgradeAllSelects + openCustomSelectSheet）：零侵入接管剩余全部 37 个原生下拉框（含二级弹窗与动态插入节点），支持分组标题、禁用项、≥8项中文 IME 搜索，彻底告别弹到毛玻璃背后点不到',
        '🔤 彻底根治共享字体误篡改与串字：syncSharedFont 默认改为 false 各管各的；修复 handleSharedFontSync 误读残留 active key 与 loadLocalFontFromDb 擅自顶包第一个字体的 Bug；@font-face 改用递增唯一名称防手机缓存串字',
      ],
    },
    {
      ver: '2.3.1',
      date: '2027-01-02',
      items: [
        '🧶 线团对话手机端大减负：将底部 4 排按钮（快捷指令、人设风格、上下文模式、勾中CoT/查冲突）全部收进默认折叠的「🧰 快捷工具/指令 ▼」抽屉，折叠态仅留极简 1 行状态胶囊 + 输入框，大幅释放聊天阅读视野',
        '📱 彻底消灭线团「单条写入 & 批量写入」弹窗原生 <select>：写入模式、重名策略、柏宝箱目标分组（含批量统一指定分组）全改为手机一键点选胶囊；覆盖/追加选择原条目升级为带中文 IME 保护的可搜索点选列表（flex-shrink: 0）',
      ],
    },
    {
      ver: '2.3.0',
      date: '2027-01-02',
      items: [
        '📱 彻底根治手机端原生 <select> 弹到毛玻璃背后点不到：设置页、外星飞船总控舱、线团快捷 API 与 AI 工坊顶栏全部升级为一键点选胶囊与大卡片列表（主/副 API 卡片含通道名+模型名+当前勾态，点一下即切）',
        '🛡️ 副 API 安全增强：编辑副 API 更改 Base URL 域名且未填新 Key 时严禁复用旧 Key；新建副 API 改用时间戳+随机串防 ID 撞车；PR.presetWriteQueues 补齐 tracked.catch() 防止控制台未捕获警告',
        '🛸 外星飞船升级「7px 极细边条模式」（fabStyle: strip | ufo，同步 ning_shared_ufo_v1 协议）：闲置 2.5s 深缩贴边为 7×48px 边条并带 36×70px 隐形触控热区与 14px 拖动防抖阈值',
        '🧩 飞船快开与 0-Key 合体备份升级为 6 件套全员支持：2×3 网格新增「🪪 自设管家 (nnus)」与「💭 摸鱼小窗 (nnbx)」，ning-suite-bundle-v2 纳入 nnus_manager_store_v1 与 nnbx_chatbox_store_v1（自动排除 messages 并 100% 剥离 Key）',
      ],
    },
    {
      ver: '2.2.2',
      date: '2027-01-02',
      items: [
        '🔒 彻底修复连点开关自动弹回：在 PR 层新增按预设串行写入队列 presetWriteQueues（Map<presetName, Promise>），确保连续调用 PR.updatePrompts 严格排队落盘，杜绝并发读旧快照互相覆盖',
        '🛡️ 彻底修复切开关误触发酒馆/外部扩展跳转别的预设版本：triggerNativePresetUIRefresh 默认仅温和执行 pm.render(false) 不再广播 OAI_PRESET_CHANGED_AFTER，仅在柏宝箱分组归类或排序落盘时按需传 emitPresetChanged: true',
      ],
    },
    {
      ver: '2.2.1',
      date: '2027-01-01',
      items: [
        '⌨️ 修复「📍 移到…」弹窗搜中文断拼音：搜索框与弹窗外框固定不重绘，仅局部刷新候选列表与底部按钮/柏宝箱归类区，并补齐 compositionstart / compositionend 中文输入法保护',
        '📱 修复长列表条目行在手机端被压扁：为「📍 移到…」弹窗列表项（[data-mt="pick"]）与线团挂载列表项（#nnpr-xta-list label）补齐 flex-shrink: 0',
      ],
    },
    {
      ver: '2.2.0',
      date: '2027-01-01',
      items: [
        '↕️ 新增「条目上下排序 + 精准移动/插入指定位置」：底层原生 prompt_order 同步落盘引擎（支持单条/多选批量保序移动、柏宝箱文件夹同步归位、绝不动采样参数）+「↩️ 撤销上次排序」',
        '📍 主列表新增「↕️ 排序」模式（☰ 手柄支持手机触摸+鼠标拖动与插入高亮线，⬆️/⬇️ 不回顶互换）与「📍 移到指定条目上/下方」弹窗（支持搜索、置顶/置底、同步归入目标柏宝箱文件夹）；新建条目支持指定插在某条目上方/下方',
        '🧭 彻底修复给「线团」/「AI 工坊」勾选条目跳回第一条：挂载与来源/参考勾选改为零重绘就地更新，renderModalContent 新增全局 data-scroll-key 内层容器双帧 rAF 滚动锁兜底',
        '🎛️ 子预设「新条目默认规则」升级为三态「关 / 开 / 不管」（默认「关」），切子方案时未记录新条目按选定规则处理且绝不动 🔒 常驻锁定条目',
      ],
    },
    {
      ver: '2.1.1',
      date: '2027-01-01',
      items: [
        '🧭 彻底修复手机端点击后面条目自动跳回顶部（Scroll-to-Top）：renderModalContent 新增双帧 requestAnimationFrame 滚动位置锁死 + preventScroll 聚焦保护，杜绝重排回顶',
        '⚡ 提示词单条开关就地无闪烁更新：无需重新过滤时直接就地切换 DOM 开关态与分组开启计数，后台静默写回预设，零跳动零卡顿',
        '🧹 全面排查列表内误清零滚动条的渲染调用（正则/子方案/文件夹/跨预设对比与查找等），列表内交互一律保持原滚动位置',
        '📱 手机端轻量视觉减负：767px 以下增大条目卡片间距（8px）与按钮触控留白（6px 9px），外层保持精简高频按钮、低频操作收纳进 ⋯ 折叠区防误触',
      ],
    },
    {
      ver: '2.1.0',
      date: '2026-12-30',
      items: [
        '🆕 跨预设对比体检升级：3 组差异默认折叠带计数徽章，顶部新增「新增/删掉/修改/未变」汇总条与「⇄ 对调参考/目标」按钮；修改项支持「🔍 红绿 Diff」弹窗（含角色/深度变化提示），新增/独有项点标题可就地预览正文',
        '📥 跨预设对比复选框多选 + 批量缝合补充：支持全选本组/清空勾选，仅对已勾选的独有条目按相对顺序/柏宝箱分组补入、仅对已勾选的修改条目弹窗确认覆盖并自动保留历史备份（0-Token、绝不动采样参数）',
        '🔄 新增「旧版预设 → 新版预设」升级迁移：按 identifier 精确匹配 → 归一化名称映射，一键同步开关状态、子预设方案与常驻锁定；新版缺失条目自动跳过并展示可折叠缺失清单，新版新增条目 100% 保持原样（子方案自动记为 keep），支持「↩️ 撤销上次迁移」无损退回',
        '🛸 小飞船「一键场景切换卡」对齐：已有场景卡新增「🔄 覆盖」原位更新快照（保留名称/图标）与「👁️ 看内容」默认折叠只读预览（预设/世界书按 <details> 逐层展开，兼容老式引用卡）',
      ],
    },
    {
      ver: '2.0.7',
      date: '2026-12-29',
      items: [
        '🛡️ 彻底根治手机端/全屏美化（如 TauriTavern / 长佩阅读页）下主面板、小飞船总控舱与二级弹窗顶部被切出屏幕的问题',
        '📌 主面板根节点（#nnpr-root）、小飞船总控舱遮罩（#ning-shared-ufo-panel）、极简快开与场景卡管理弹窗统一改挂到 documentElement，彻底脱离 body 美化样式干扰',
        '📐 全面废除遮罩上的 align-items: center，改用 flex-start + 内层 margin: auto 0 + 安全区留白（兼容 --tt-inset-top / env(safe-area-inset-top)），手机端全屏面板跟随遮罩 100% 高度绝不切顶',
      ],
    },
    {
      ver: '2.0.6',
      date: '2026-12-27',
      items: [
        '🔄 子方案新增「覆盖」原位更新：直接用当前预设条目开关覆盖已有子方案（保留原 ID、顺序及所有聊天/角色/场景卡绑定）',
        '↩️ 子方案新增「撤销上次切换」：应用子方案后自动快照切换前开关，误点一键无损退回并同步文件夹静音状态（切预设自动隐藏）',
        '🌐 小飞船场景卡管理手动下拉框对齐世界书 v3.9.0，新增「全局统一预设」（gp: 前缀）可选绑定',
        '📸 收录共享小飞船「一键抓取当前状态」场景快照（wbSnap + presetSnap）与极简 4 格快开切换（版本递增防缓存）',
      ],
    },
    {
      ver: '2.0.5',
      date: '2026-12-26',
      items: [
        '👁️ 修复子方案绑定「看内容」显示 0 条：正确读取 boundSub.rules 中 rule === "on" 的条目并兼容旧 states 字段',
        '🛡️ 加固聊天管家快照桥接：applyChatStateSnapshot 拦截已删除/不存在的预设、切预设后同步刷新列表与文件夹开关态；captureChatStateSnapshot 校验轮换池归属防串预设',
        '🔤 修复 runSafeReplace 连续中英混合词（如 u的u的u的）漏替偶数位，改用回调检查 offset - 1 全浏览器兼容',
        '🛸 补齐主弹窗顶栏 🛸 下拉菜单「💬 聊天管家」入口，优化顶部全折叠/全展开判定（忽略已删旧分组 ID）',
        '✨ 细节修补：共享常用语管理改用 editId 防删除/排序错位、插常用语后实时刷新字数与 Token、点宏替换胶囊保留防误伤勾选态',
      ],
    },
    {
      ver: '2.0.4',
      date: '2026-12-26',
      items: [
        '📂 文件夹默认全部折叠 + 持久记忆：柏宝箱分组与新建文件夹默认折叠，自动记忆展开状态，顶部新增「📂 全展开 / 📁 全折叠」一键切换',
        '🎨 批量标色与色标一键开关：批量操作栏新增 5 色点批量标色/清除色标；按色标筛选时支持「⚡ 全开此色标 / 全关此色标」（跳过系统与锁定条目）',
        '✏️ 聊天/角色绑定快照升级：支持「✏️ 改名」自定义备注与「👁️ 看内容」弹窗查看开启条目、深度与总 Token',
        '🛡️ 单条与批量替换防误伤升级：默认勾选「跳过已有宏 {{...}}」与「英文整词防误伤」，u → {{user}} 精准命中中文语境绝不误伤 user/you，补齐 7 组快捷胶囊',
        '✍️ 精修大框与放大模式：#nnpr-single-textarea 加高并锁定手机内滚动，新增「⛶ 放大精修」专注模式',
        '📌 全家桶共享常用语 + 修复括号光标：接入 ning_shared_snippets_v1 支持 $| 光标落点与弹窗管理；修复 <> / </> / <></> 手机端光标精准落位与防失焦',
        '🛸 外星飞船 4 件套对齐 + 聊天管家桥接：飞船面板 2×2 补齐「💬 聊天管家」、合体备份纳入聊天管家与常用语，__NNPR_BRIDGE__ 新增 captureChatStateSnapshot / applyChatStateSnapshot',
      ],
    },
    {
      ver: '2.0.3',
      date: '2026-12-25',
      items: [
        '🪟 彻底修复浅色毛玻璃（冰川/iOS26）下轮换池、线团大窗与一键全写弹窗偏透明：移除行内外观覆盖，交由样式表 88%–90% 实感磨砂接管，并恢复普通暗/亮主题零多余模糊开销',
        '⚡ 优化本地批量拆条编辑体验：改为 150ms 防抖局部刷新预览 DOM，彻底消除手机长文本输入跳光标、滚回顶部与卡顿；修复自定义分隔符中文输入法与 ==== 消失问题',
        '📥 修复线团一键写入全部顺序与刷新：同分组多张卡保持 [A,B,C] 原顺序落位、提前计算 deferRefresh 并做分组名小写去重；为 3 处写入确认按钮全部加上防连点提交锁',
        '🛡️ 保护原条目分组与 @D0 深度：线团单卡切换为「覆盖/追加到 CoT」时默认保持原分组，仅在补丁显式写明角色/深度时才覆盖；补齐全角 CONTENT：、GROUP 尖括号剥离、空块防假卡片与历史记录文案',
      ],
    },
    {
      ver: '2.0.2',
      date: '2026-12-25',
      items: [
        '🪟 修复毛玻璃透明弹窗：管理轮换池与线团大窗编辑全面升级为实感毛玻璃子弹窗，并补齐冰川/iOS26 主题不透明层次，5 套主题清晰不发透',
        '📄 新增 0 Token 本地文本批量拆条：在「＋ 新建」顶部切换批量拆条，支持智能识别 / Markdown # 标题 / XML 标签 / 分隔符 4 种模式，默认正文保留标题行与外层 XML 标签，可统一设角色/@D0 深度、一键归入柏宝箱分组及轮换池',
        '🧩 升级线团 AI 拆条归类与一键全写：新增「🧩 拆条并自动分类」快捷胶囊，解析并展示 GROUP 推荐分组徽章；多张补丁卡新增「📥 一键写入全部」按各自推荐分组自动新建/归位并记入历史；单卡写回补齐新建柏宝箱分组、手选任意覆盖条目与追加到指定 CoT 条目末尾（含 Diff 预览）',
      ],
    },
    {
      ver: '2.0.1',
      date: '2026-12-24',
      items: [
        '🔴 紧急修复刷新丢失数据：normalizeStore 白名单补齐 rotationPools、colorTags 与 openDefaultMode，保存/刷新不再清空轮换池、色点标签与默认直达设置',
        '🔴 修复书转预设插值下标错位：preExistNameMap 改存条目 ID 动态寻址，彻底消除同批插入后覆盖错条目的隐患',
        '🔴 修复合体备份还原与同步：restorePreserveApiKeys 支持递归数组按 id/下标保留人设工坊等插件原有 API Key；导入同步写酒馆全局变量并重载内存，兼容 data/keys 字段',
        '🔴 修复批量替换与批量删除状态互串：拆分 state.batchReplaceSelectedIds 独立状态，切换预设自动重置批量范围；并在批量栏补齐「🔁 替换所选」',
        '🔴 真正接通线团 4 档读取范围与 4 套提示词：实时注入目录地图与选定提示词、准确统计 Token，修复 isCotPromptEntry 正则精准识别【CoT】/主CoT',
        '🛸 三插件契约强制对齐：quickTarget 统一为 nnwb/nnpr/nnps（兼容旧值映射）、飞船 owner 归属权防劫持与热重载无缝移交、面板补齐毛玻璃滑块与滚动保护、修复顶栏🛸显隐与设置页缺失闭合标签',
      ],
    },
    {
      ver: '2.0.0',
      date: '2026-12-24',
      items: [
        '🎡 小剧场轮换池升级 2.0：支持每次同时开 1/2/3 条、顺序成组轮换（⏭ 下一组）、📌 单条钉住保留、🎟️ 不放回抽签（抽完一轮再洗牌）与多池「🎰 全池一起换」联动，手动开关同步兼容上限互斥',
        '⚔️ 新增「已开条目防打架快查」：条目页与线团页一键扫描当前全部已开条目，专查人设/文风互搏、格式结尾抢占与重复规则',
        '🎨 新增条目「彩色小圆点」极速筛选：内置 🔴核心 / 🟡小剧场 / 🟢彩蛋 / 🟣多人卡 / 🔵待调教 5 颗色点，手机单手免打字秒筛',
        '📱 公共字体库防手机闪退优化：列表改用 IndexedDB openCursor 仅读轻量元信息，选中字体时再按需读取二进制',
        '🛸 全家桶联动 2.0：外星飞船总控舱新增「🎬 一键场景切换卡」（ning_shared_scenes_v1）并发联动世界书与预设，新增「📦 全家桶一键合体安全大备份」（ning-suite-bundle-v2，强制 100% 剥离所有 API Key）',
      ],
    },
    {
      ver: '1.9.0',
      date: '2026-12-24',
      items: [
        '🐛 修复 v1.8.4 遗留问题：保留世界书 order=0、防止 depth=null 误判为 @D0、快切书异步竞态保护、同批重名条目自我冲突、柏宝箱仅星标无分组显示、新建副 API 先点拉取不再清空表单',
        '📱 手机端 UI 大瘦身与提速：新增「打开直达当前启用预设条目页」；搜索框占满第 1 整行 + 150ms 防抖与局部刷新；条目行默认清爽单行（点 ⋯ 展开次级操作）；Token/索引缓存 + Set 分组查找 + 超长列表分批加载',
        '🎡 新增「专属轮换池（小剧场盲盒池）」：自由圈定或一键导入柏宝箱分组（自动过滤占位/空白/短分隔装饰条/锁定条），顶部迷你胶囊条一键下一个 / 随机 / 关，支持池内单选互斥',
        '🔁 单条与批量替换精准升级：免打双花括号快捷填充胶囊（{{char}} → char 等）、按柏宝箱分组/本地文件夹筛选、命中列表逐条勾选、批量模式直通替换、一键撤回上次批量替换',
        '📦 整组缝合升级：补充本地文件夹整组缝合，新增「同标题 + 同内容」双重自动去重（含 Dice 相似度检测）',
        '🧶 线团完全体升级：极简 1 行顶栏、输入框 3 行自动长高（回车仅换行）、4 档读取范围实时 Token 提醒、4 套可编辑提示词（含定位军师 / CoT 原地增量缝合 / 格式模仿 / 双卡主条目+召回 CoT）',
        '🛸 全家桶统一新增「外星飞船总控舱」（ning_shared_ufo_v1）：单例防重复挂载、三插件入口 + 快捷切主题与毛玻璃、可切菜单/固定快捷打开模式，可彻底关闭退回原独立悬浮球',
      ],
    },
    {
      ver: '1.8.4',
      date: '2026-12-23',
      items: [
        '📖 跨预设缝合新增「书↔预设」双向互通页签：支持「世界书 → 一键缝合到预设」与「预设 → 一键转成世界书」（纯本地 0 Token，绝不改动采样参数）',
        '⚡ 针对大书库做轻量化优化：选书列表搜索 + 限显 50 本并优先置顶当前启用中的世界书，按需单本读取不卡顿，全部搜索框均带手机中文 IME 保护',
        '📁 世界书缝合到预设自动保留 @D 深度/顺序/角色，支持一键按世界书名自动建柏宝箱分组文件夹；预设转世界书自动过滤占位符并默认设蓝灯常驻',
      ],
    },
    {
      ver: '1.8.3',
      date: '2026-12-22',
      items: [
        '📁 彻底修复「非当前激活预设」读不到柏宝箱分组的 Bug：不用再先去酒馆切换预设，点进任意预设即可直接读取完整柏宝箱分组',
        '🔧 兼容酒馆 PresetManager.getPresetList().presets 为数组时的 preset_names 下标索引（同时兼容对象形式与 getCompletionPresetByName）',
        '♻️ 空分组结果不再锁死缓存，openPreset 打开预设时自动强制拉取一次柏宝箱分组',
      ],
    },
    {
      ver: '1.8.2',
      date: '2026-12-22',
      items: [
        '🔌 修复编辑已保存副 API 时点「拉取模型」因密码框留空导致发空 Key 报错的问题，留空自动使用已保存的 apiKey',
        '🛸 修复顶栏全家桶快捷跳转菜单（.nnpr-suite-pop）被标签栏/正文遮挡的问题（提升 .nnpr-header 层级至 z-index: 20）',
        '🔤 修复大窗精修与红绿 Diff 弹窗标题含 & / < / > 时被双重转义显示乱码的问题',
        '📱 补齐主页/条目/正则等全部搜索框及线团附加条目搜索框（#nnpr-xta-search）的手机中文输入法（IME）防打断保护',
        '💾 返回主页前自动落盘待保存修改，单条保存后同步清理预览草稿，历史记录回滚完整恢复角色/位置/开关并保留 depth/order=0',
      ],
    },
    {
      ver: '1.8.1',
      date: '2026-12-22',
      items: [
        '🛸 顶栏新增「宁宁全家桶快捷跳转」小按钮（🛸）并精简主题按钮为纯图标：手机竖屏点一下即可直达世界书 / 人设工坊 / 副本工坊，不挤占标题宽度',
        '🚨 防 API Key 泄露全面升级：设置页常驻醒目红字安全横幅；勾选含 Key 导出后按钮变红、强制二次确认、文件名带 PRIVATE-含Key切勿外传、JSON 首行写警告，且导出/复制完自动复位取消勾选；编辑已有副 API 时密码框默认留空不暴露明文',
        '🐛 修复 P0 关键 Bug：补齐线团「附加条目 / 写入补丁 / 八股体检」弹窗 CSS、修复线团「🔍 Diff」报错与 AI 修改历史未持久化、修复「大窗精修」正文保存丢失、修复线团写回柏宝箱分组与 @D0 深度被改回 4、修复名称含 Token/Author 的预设被误清洗',
        '⚡ 修复重试等待时点停止卡死、主 API 流式叠字、副 API 尾包截断、共享 API 删除后复活（新增 tombstones 墓碑）及脚本热重载残留监听',
        '📱 手机端专项体验优化：大窗精修新增「↩ 撤销」防误删、修复手机拼音输入法（IME）搜索掉键盘、滑块与 CSS 输入防抖省电、线团顶栏支持一键折叠、悬浮球按真实尺寸算边界防粘手',
      ],
    },
    {
      ver: '1.8.0',
      date: '2026-12-22',
      items: [
        '🧶 新增预设调教对话助手「线团」（手机端专属单栏清爽布局）：AI 工坊顶部支持「🧶 线团对话 / 📝 表单工坊」一键切换，进入对话自动隐藏表单参数，把视野留给气泡聊天',
        '💾 线团支持多会话本地自动保存（新建 / 切换 / 改名 / 删除）、单条气泡「📌 钉住」永不遗忘、防爆 Token 滑动窗口（最近 10 条 + 全部钉住）与一键「🗜️ 压缩前文成备忘」',
        '📎 抽屉式带入预设条目：平时只占一颗小胶囊，点开浮层即可搜索勾选条目或一键带入当前全部已开条目，不挤占聊天屏幕',
        '🧩 线团输出的预设补丁自动收成「可折叠补丁卡片」：展开看正文，直接支持「🔍 Diff 对比 / 🩺 零 Token 八股体检 / 📥 直接写入预设（可选保留新建或覆盖 + 柏宝箱分组）」',
        '⚡ 输入框上方新增单行横滑快捷指令胶囊（查冲突 / 贴酒馆翻车回复 / 去八股 / 瘦身省 Token / 补新约束），手机端单手操作更顺手',
      ],
    },
    {
      ver: '1.7.0',
      date: '2026-12-22',
      items: [
        '🔗 接入「宁宁全家桶共享中枢 (v1.0)」：副 API 池（ning_shared_apis_v1）、主题/毛玻璃/字号/CSS 皮肤（ning_shared_appearance_v1）、负面禁词补丁库（ning_shared_banned_v1）支持一次配置、全家桶实时同步，设置页支持 4 项独立开关',
        '🧲 新增「全家桶悬浮球防重叠自动错开（ning_shared_fab_slots_v1）」：多个宁宁插件悬浮球同侧停靠时自动保持 ≥ 56px 间距，不再互相压住',
        '⛶ 顶部新增「放大 / 还原」大屏视野按钮（96vw × 94dvh），查看长预设条目、行级 Diff 与 AI 卡片更舒展',
        '🩺 新增「零 Token 本地即时八股体检」：内置 7 大类去 AI 味套话 + 标点堆砌检测，并自动合并共享禁词库，条目预览区与 AI 生成卡片均可一键秒出分类诊断报告并带报告去 AI 精修',
        '🧼 AI 改写工坊新增「附带全家桶共享禁词规则」勾选项；配置导出继续默认完全剥离 API Key',
      ],
    },
    {
      ver: '1.6.0',
      date: '2026-12-21',
      items: [
        '🎨 全家桶 5 套主题补齐：新增「🧊 冰川淡蓝玻璃」与「🍏 仿 iOS 26 玻璃」，并优化夜间毛玻璃二级弹窗通透度',
        '🔤 接入「宁宁全家桶公共字体库 (ning_shared_fonts_db)」：支持导入整个字体文件夹、手机端批量多选、自动去重与跨插件实时同步切换，同时补齐字体预设与字号滑块',
        '🖌️ 自定义 CSS 多皮肤槽位 + 一键复制/导出《宁宁预设缝合助手_AI美化需求说明.md》',
        '🫧 悬浮球补齐「贴边藏匿深度 (0%–80%)」滑块',
        '✨ AI 改写工坊升级：新增发送前总 Token 预估与超长预警（6000 / 12000t）、长条目「🪟 大窗精修」居中弹窗、AI 覆盖前 & 历史记录行级红绿 Diff 对比',
        '📌 新增「记住上次停留的视图/标签页」开关，以及点击版本号查看更新日志',
      ],
    },
    {
      ver: '1.5.0',
      date: '2026-12-19',
      items: [
        '📦 柏宝箱分组新增「整组缝合」：可把整个柏宝箱文件夹连同组内条目一键缝到其他预设（支持合并同名/新建独立组、跳过/保留副本/覆盖）',
      ],
    },
    {
      ver: '1.4.0',
      date: '2026-12-18',
      items: [
        '📁 修复柏宝箱分组落位：改用原生保存链路 + 原子落位到目标文件夹最底部',
        '📚 AI 改写支持跨预设输入参考预设、3 种保留版本写入模式，以及本地历史修改记录与一键恢复旧版',
      ],
    },
    {
      ver: '1.3.0',
      date: '2026-12-17',
      items: [
        '✨ 新增 AI 预设条目自动拆分 / 完善工坊，内置 DeepSeek 官方预设与独立本地 API 存储',
        '📋 新增批量选择条目复制 / 导出 TXT，同步按钮更名并加入二次确认保护',
      ],
    },
  ];
  const AI_API_STORE_KEY = 'nnpr_ai_api_store_v1';
  const AI_HISTORY_STORE_KEY = 'nnpr_ai_history_v1';
  const XT_SESSIONS_KEY = 'nnpr_xiantuan_sessions_v1';
  const MAX_AI_HISTORY_RECORDS = 50;
  const APP_NAME = '宁宁预设缝合助手';
  const STORAGE_KEY = 'nnpr_manager_store_v1';
  const BACKUP_STORAGE_KEY = 'nnpr_manager_store_v1_autobak';
  const ROOT_ID = 'nnpr-root';
  const STYLE_ID = 'nnpr-style';
  const WAND_BTN_ID = 'nnpr-wand-btn';
  const EXT_PANEL_ID = 'nnpr-ext-panel';
  const FLOAT_BTN_ID = 'nnpr-float-btn';
  const PAGE_SIZE = 30;

  // SillyTavern / 酒馆助手系统与占位提示词 ID（不可删除、不可重复插入）
  const SYSTEM_PROMPT_IDS = new Set(['main', 'nsfw', 'jailbreak', 'enhanceDefinitions']);
  const PLACEHOLDER_PROMPT_IDS = new Set([
    'worldInfoBefore',
    'personaDescription',
    'charDescription',
    'charPersonality',
    'scenario',
    'worldInfoAfter',
    'dialogueExamples',
    'chatHistory',
  ]);

  const WIN = (function () {
    try {
      return window.parent && window.parent.document ? window.parent : window;
    } catch {
      return window;
    }
  })();
  const DOC = WIN.document;

  function getTH() {
    return window.TavernHelper || WIN.TavernHelper || window;
  }

  function getSTContext() {
    try {
      const st = WIN.SillyTavern || window.SillyTavern;
      if (st && typeof st.getContext === 'function') return st.getContext();
    } catch {
      // ignore
    }
    return null;
  }

  // 脚本热重载先清理旧实例，防止重复绑定事件与定时器泄漏
  if (typeof WIN.__NNPR_CLEANUP__ === 'function') {
    try {
      WIN.__NNPR_CLEANUP__();
    } catch {
      // ignore
    }
  }

  function notify(msg, type = 'info') {
    const safeMsg = escapeHtml(String(msg ?? ''));
    try {
      const t = WIN.toastr || window.toastr;
      if (t && typeof t[type] === 'function') {
        t[type](safeMsg, escapeHtml(APP_NAME));
        return;
      }
    } catch {
      // ignore
    }
    console.log(`[NNPR ${type}]`, msg);
  }

  const DEFAULT_STORE = {
    theme: 'glass-dark',
    glassOpacity: 38,
    glassBlur: 20,
    buttons: {
      wand: true,
      extension: true,
      floating: false,
    },
    floatingPos: {
      top: 174,
      left: null,
      right: 16,
      bottom: null,
    },
    floatingIcon: '🧵',
    floatingSize: 44,
    floatingIdleOpacity: 30,
    floatingTuckDepth: 55,
    fontSize: 13,
    fontPreset: 'default', // 'default' | 'serif' | 'round' | 'mono' | 'custom' | 'local'
    customFontUrl: '',
    customFontName: '',
    localFontId: '',
    localFontName: '',
    localFontSize: 0,
    syncSharedFont: false,
    syncSharedApis: true,
    syncSharedAppearance: true,
    syncSharedBanned: true,
    syncFabAutoStagger: true,
    aiAttachSharedBanned: false,
    customCss: '',
    customCssSlots: [],
    activeCssSlotId: '',
    rememberLastView: false,
    lastViewState: { view: 'home', presetName: '', presetTab: 'subpresets', crossTab: 'compare' },
    entryViewMode: 'folder', // 'folder' | 'baibai' | 'flat'
    subPresetUnknownRule: 'off', // 'off' | 'on' | 'keep'
    presetMaskMode: 'none', // 'none' | 'blur' | 'first' | 'hidden'
    favorites: [],
    scanConfig: {
      mode: 'whitelist',
      whitelist: [],
      blacklist: [],
    },
    presets: {},
  };

  // 安全白名单清洗：确保本地持久化与备份导出绝不夹带任何 API key / token / 敏感凭据
  const SENSITIVE_KEY_RE = /(api[_-]?key|secret|password|passwd|token|auth|cookie|credential|proxy[_-]?url|reverse[_-]?proxy|oai_settings)/i;

  function sanitizePlainObject(obj, depth = 0) {
    if (depth > 8 || obj == null) return obj;
    if (Array.isArray(obj)) return obj.map((v) => sanitizePlainObject(v, depth + 1));
    if (typeof obj !== 'object') return obj;
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      if (SENSITIVE_KEY_RE.test(k)) continue;
      out[k] = sanitizePlainObject(v, depth + 1);
    }
    return out;
  }

  function normalizeStore(parsed) {
    // 严格按白名单字段构造，绝不对用户预设名/聊天绑定键名执行 SENSITIVE_KEY_RE，避免含 Token/Author 等名称被误清空
    const src = parsed && typeof parsed === 'object' ? parsed : {};
    const presetsClean = {};
    if (src.presets && typeof src.presets === 'object') {
      for (const [pName, pVal] of Object.entries(src.presets)) {
        if (!pVal || typeof pVal !== 'object') continue;
        presetsClean[pName] = {
          subPresets: Array.isArray(pVal.subPresets) ? pVal.subPresets : [],
          lockedIds: Array.isArray(pVal.lockedIds) ? pVal.lockedIds.map(String) : [],
          folders: Array.isArray(pVal.folders) ? pVal.folders : [],
          chatBindings: pVal.chatBindings && typeof pVal.chatBindings === 'object' ? pVal.chatBindings : {},
          charBindings: pVal.charBindings && typeof pVal.charBindings === 'object' ? pVal.charBindings : {},
          lastChatSnapshot: pVal.lastChatSnapshot || null,
          rotationPools: Array.isArray(pVal.rotationPools) ? pVal.rotationPools : [],
          colorTags: pVal.colorTags && typeof pVal.colorTags === 'object' ? pVal.colorTags : {},
          baibaiExpandedIds: Array.isArray(pVal.baibaiExpandedIds) ? pVal.baibaiExpandedIds.map(String) : [],
        };
      }
    }
    return {
      theme: ALL_THEMES.includes(src.theme) ? src.theme : DEFAULT_STORE.theme,
      glassOpacity: Number.isFinite(Number(src.glassOpacity))
        ? Math.max(15, Math.min(85, Number(src.glassOpacity)))
        : DEFAULT_STORE.glassOpacity,
      glassBlur: Number.isFinite(Number(src.glassBlur))
        ? Math.max(4, Math.min(32, Number(src.glassBlur)))
        : DEFAULT_STORE.glassBlur,
      buttons: {
        wand: src.buttons?.wand !== undefined ? Boolean(src.buttons.wand) : DEFAULT_STORE.buttons.wand,
        extension: src.buttons?.extension !== undefined ? Boolean(src.buttons.extension) : DEFAULT_STORE.buttons.extension,
        floating: src.buttons?.floating !== undefined ? Boolean(src.buttons.floating) : DEFAULT_STORE.buttons.floating,
      },
      floatingPos: {
        top: src.floatingPos?.top ?? DEFAULT_STORE.floatingPos.top,
        left: src.floatingPos?.left ?? DEFAULT_STORE.floatingPos.left,
        right: src.floatingPos?.right ?? DEFAULT_STORE.floatingPos.right,
        bottom: src.floatingPos?.bottom ?? DEFAULT_STORE.floatingPos.bottom,
      },
      floatingIcon:
        typeof src.floatingIcon === 'string' && src.floatingIcon.trim()
          ? src.floatingIcon.trim().slice(0, 4)
          : DEFAULT_STORE.floatingIcon,
      floatingSize: Number.isFinite(Number(src.floatingSize))
        ? Math.max(34, Math.min(60, Number(src.floatingSize)))
        : DEFAULT_STORE.floatingSize,
      floatingIdleOpacity: Number.isFinite(Number(src.floatingIdleOpacity))
        ? Math.max(10, Math.min(85, Number(src.floatingIdleOpacity)))
        : DEFAULT_STORE.floatingIdleOpacity,
      floatingTuckDepth: Number.isFinite(Number(src.floatingTuckDepth))
        ? Math.max(0, Math.min(80, Number(src.floatingTuckDepth)))
        : DEFAULT_STORE.floatingTuckDepth,
      fontSize: Number.isFinite(Number(src.fontSize))
        ? Math.max(12, Math.min(18, Number(src.fontSize)))
        : DEFAULT_STORE.fontSize,
      fontPreset: ['default', 'serif', 'round', 'mono', 'custom', 'local'].includes(src.fontPreset)
        ? src.fontPreset
        : DEFAULT_STORE.fontPreset,
      customFontUrl: typeof src.customFontUrl === 'string' ? src.customFontUrl.slice(0, 1000) : '',
      customFontName: typeof src.customFontName === 'string' ? src.customFontName.slice(0, 120) : '',
      localFontId: typeof src.localFontId === 'string' ? src.localFontId.slice(0, 120) : '',
      localFontName: typeof src.localFontName === 'string' ? src.localFontName.slice(0, 200) : '',
      localFontSize: Number.isFinite(Number(src.localFontSize)) ? Math.max(0, Number(src.localFontSize)) : 0,
      syncSharedFont: src.syncSharedFont !== undefined ? Boolean(src.syncSharedFont) : false,
      syncSharedApis: src.syncSharedApis !== undefined ? Boolean(src.syncSharedApis) : true,
      syncSharedAppearance: src.syncSharedAppearance !== undefined ? Boolean(src.syncSharedAppearance) : true,
      syncSharedBanned: src.syncSharedBanned !== undefined ? Boolean(src.syncSharedBanned) : true,
      syncFabAutoStagger: src.syncFabAutoStagger !== undefined ? Boolean(src.syncFabAutoStagger) : true,
      aiAttachSharedBanned: Boolean(src.aiAttachSharedBanned),
      customCss: typeof src.customCss === 'string' ? src.customCss.slice(0, 80000) : '',
      customCssSlots: Array.isArray(src.customCssSlots)
        ? src.customCssSlots
            .filter((x) => x && typeof x === 'object' && typeof x.name === 'string')
            .slice(0, 20)
            .map((x) => ({
              id: String(x.id || ('css_' + Math.random().toString(36).slice(2, 8))),
              name: String(x.name).slice(0, 60),
              css: typeof x.css === 'string' ? x.css.slice(0, 80000) : '',
              updatedAt: Number(x.updatedAt || Date.now()),
            }))
        : [],
      activeCssSlotId: typeof src.activeCssSlotId === 'string' ? src.activeCssSlotId.slice(0, 80) : '',
      rememberLastView: Boolean(src.rememberLastView),
      lastViewState: {
        view: ['home', 'preset', 'cross', 'settings'].includes(src.lastViewState?.view) ? src.lastViewState.view : 'home',
        presetName: typeof src.lastViewState?.presetName === 'string' ? src.lastViewState.presetName : '',
        presetTab: ['subpresets', 'prompts', 'regexes', 'replace', 'ai'].includes(src.lastViewState?.presetTab)
          ? src.lastViewState.presetTab
          : 'subpresets',
        crossTab: ['compare', 'migrate', 'regex', 'wb', 'find', 'batch', 'scope'].includes(src.lastViewState?.crossTab)
          ? src.lastViewState.crossTab
          : 'compare',
      },
      entryViewMode: ['folder', 'baibai', 'flat'].includes(src.entryViewMode)
        ? src.entryViewMode
        : DEFAULT_STORE.entryViewMode,
      subPresetUnknownRule: ['off', 'on', 'keep'].includes(src.subPresetUnknownRule) ? src.subPresetUnknownRule : 'off',
      presetMaskMode: ['none', 'blur', 'first', 'hidden'].includes(src.presetMaskMode)
        ? src.presetMaskMode
        : 'none',
      favorites: Array.isArray(src.favorites) ? src.favorites.map(String) : [],
      scanConfig: {
        mode: ['whitelist', 'blacklist', 'all'].includes(src.scanConfig?.mode)
          ? src.scanConfig.mode
          : 'whitelist',
        whitelist: Array.isArray(src.scanConfig?.whitelist) ? src.scanConfig.whitelist.map(String) : [],
        blacklist: Array.isArray(src.scanConfig?.blacklist) ? src.scanConfig.blacklist.map(String) : [],
      },
      openDefaultMode: (() => {
        const m = src.openDefaultMode === 'loaded_subpresets'
          ? 'active_subpresets'
          : src.openDefaultMode === 'loaded_prompts'
          ? 'active_prompts'
          : src.openDefaultMode;
        if (['home', 'remember', 'active_subpresets', 'active_prompts'].includes(m)) return m;
        return src.rememberLastView ? 'remember' : 'home';
      })(),
      presets: presetsClean,
    };
  }

  function buildSafeExportStore() {
    return normalizeStore(state.store);
  }

  function loadStore() {
    try {
      let raw = null;
      const th = getTH();
      if (th && typeof th.getVariables === 'function') {
        try {
          const gVars = th.getVariables({ type: 'global' });
          if (gVars && gVars[STORAGE_KEY]) {
            raw = typeof gVars[STORAGE_KEY] === 'string' ? gVars[STORAGE_KEY] : JSON.stringify(gVars[STORAGE_KEY]);
          }
        } catch {
          // ignore
        }
      }
      if (!raw) {
        raw = WIN.localStorage.getItem(STORAGE_KEY) || WIN.localStorage.getItem(BACKUP_STORAGE_KEY);
      }
      if (!raw) return normalizeStore(DEFAULT_STORE);
      const parsed = JSON.parse(raw);
      const clean = normalizeStore(parsed);
      try {
        const hasData =
          Object.keys(clean.presets).length > 0 ||
          (Array.isArray(clean.favorites) && clean.favorites.length > 0);
        if (hasData) {
          WIN.localStorage.setItem(BACKUP_STORAGE_KEY, JSON.stringify(clean));
        }
      } catch {
        // ignore
      }
      return clean;
    } catch {
      return normalizeStore(DEFAULT_STORE);
    }
  }

  function saveStore() {
    try {
      const safe = buildSafeExportStore();
      WIN.localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
      const th = getTH();
      if (th && typeof th.insertOrAssignVariables === 'function') {
        th.insertOrAssignVariables({ [STORAGE_KEY]: safe }, { type: 'global' });
      }
    } catch (err) {
      console.error('[NNPR] 保存配置失败:', err);
      notify('保存插件配置失败（浏览器存储空间可能已满），请及时导出备份', 'warning');
    }
  }

  function getPresetStoreData(presetName) {
    if (!state.store.presets[presetName]) {
      state.store.presets[presetName] = {
        subPresets: [],
        lockedIds: [],
        rotationPools: [],
        colorTags: {},
        baibaiExpandedIds: [],
        folders: [],
        chatBindings: {},
        charBindings: {},
        lastChatSnapshot: null,
      };
    }
    const data = state.store.presets[presetName];
    if (!Array.isArray(data.subPresets)) data.subPresets = [];
    if (!Array.isArray(data.lockedIds)) data.lockedIds = [];
    if (!Array.isArray(data.folders)) data.folders = [];
    if (!Array.isArray(data.baibaiExpandedIds)) data.baibaiExpandedIds = [];
    if (!data.chatBindings || typeof data.chatBindings !== 'object') data.chatBindings = {};
    if (!data.charBindings || typeof data.charBindings !== 'object') data.charBindings = {};
    if (data.lastChatSnapshot === undefined) data.lastChatSnapshot = null;
    return data;
  }

  const state = {
    store: loadStore(),
    isOpen: false,
    modalExpanded: false,
    sharedBannedSets: [],
    sharedActiveBannedSetId: '',
    aiSubMode: 'chat', // 'chat' | 'form'
    xtInput: '',
    xtIsStreaming: false,
    xtStreamText: '',
    xtLastError: '',
    xtRetryStatus: '',
    xtApiQuickOpen: false,
    xtSummaryOpen: false,
    xtAttachIds: new Set(),
    xtUseAllEnabled: false,
    xtTopbarCollapsed: false,
    xtToolsDrawerOpen: false,
    suiteMenuOpen: false,
    promptToolbarToolsOpen: false,
    expandedPromptActionId: '',
    promptIndexMap: new Map(),
    promptTokenCache: new Map(),
    ungroupedRenderLimit: 80,
    aiDraftApi: null,
    batchReplaceUndo: null,
    batchReplaceSelectedIds: new Set(),
    batchFolderFilter: '',
    xtCtxMode: 'map', // 'map' | 'enabled' | 'manual' | 'all'
    xtToolsOpen: false,
    xtPromptId: 'locator',
    xtShowPromptMgr: false,
    xtEditingPromptId: '',
    activeRotationPoolId: '',
    rotationMgrOpen: false,
    promptColorFilter: '',
    imeComposing: false,
    view: 'home', // 'home' | 'preset' | 'cross' | 'settings'
    homeSearch: '',
    homeCollapsed: { favorites: false, current: false, all: true },
    allPresetsLimit: PAGE_SIZE,
    allNames: [],
    loadedPresetName: '',
    revealedSubIds: new Set(),
    showLastChatEntries: false,
    currentPreset: null,
    presetTab: 'subpresets', // 'subpresets' | 'prompts' | 'replace'
    prompts: [],
    promptSearch: '',
    // v1.1: 预设正则管理状态
    regexes: [],
    regexSearch: '',
    regexFilter: 'all', // 'all' | 'on' | 'off'
    expandedRegexIds: new Set(),
    regexDrafts: {},
    creatingRegex: null,
    regexCopyPanelId: null,
    regexCopyTargetSearch: '',
    regexCopyTargets: new Set(),
    regexBatchMode: false,
    regexBatchSelectedIds: new Set(),
    regexBatchCopyOpen: false,
    regexBatchCopySearch: '',
    regexBatchCopyTargets: new Set(),
    promptFilter: 'all', // 'all' | 'on' | 'off' | 'locked' | 'in_chat' | 'system'
    expandedSettingsIds: new Set(),
    expandedPreviewIds: new Set(),
    inlinePreviewDrafts: {},
    promptsScrollTop: 0,
    singleFindOpen: false,
    singleFindText: '',
    singleReplaceText: '',
    singleFindCase: false,
    singleSkipMacros: true,
    singleWholeWord: true,
    singleFocusMode: false,
    batchSkipMacros: true,
    batchWholeWord: true,
    crossBatchSkipMacros: true,
    crossBatchWholeWord: true,
    // 跨预设复制面板状态
    copyPanelId: null,
    copyTargetSearch: '',
    copyTargetPresets: new Set(),
    copyBaiBaiChoice: '__none__', // '__none__' | 'new' | 'grp:<id>' | 'name:<name>'
    copyBaiBaiNewName: '',
    batchCopyBaiBaiChoice: '__none__',
    batchCopyBaiBaiNewName: '',
    crossMissingBaiBaiChoice: '__auto__', // '__auto__' | '__none__' | 'new' | 'name:<name>'
    crossMissingBaiBaiNewName: '',
    crossMissingInsertPos: 'default',
    crossMissingInsertAnchorId: '',
    baibaiGroupsCache: {}, // { [presetName]: { groups: [...], prompts: {...}, favorites: [...] } }
    // 新建条目表单状态
    creatingPrompt: null,
    showPasteImport: false,
    pasteImportText: '',
    // 批量多选模式状态
    batchSelectMode: false,
    batchSelectedIds: new Set(),
    // v2.2.0: 排序模式与撤销快照
    sortMode: false,
    lastReorderUndo: null,
    batchCopyOpen: false,
    batchCopySearch: '',
    batchCopyTargets: new Set(),
    // 文件夹编辑状态
    editingFolder: null,
    folderPromptSearch: '',
    // 柏宝箱只读分组折叠状态
    baibaiCollapsedKeys: new Set(),
    bbStitchGroupId: '',
    bbStitchGroupName: '',
    bbStitchTargets: new Set(),
    bbStitchSearch: '',
    bbStitchFolderMode: 'merge_or_create', // 'merge_or_create' | 'force_new'
    bbStitchNewFolderName: '',
    bbStitchDupMode: 'skip', // 'skip' | 'keep_copy' | 'overwrite'
    // 单条编辑撤回快照 & 草稿暂存
    lastSavedSnapshots: {},
    unsavedDrafts: {},
    // 跨预设缝合同步与批量工具状态
    crossTab: 'compare', // 'compare' | 'regex' | 'wb' | 'find' | 'batch' | 'scope'
    // v1.8.4: 世界书 ↔ 预设双向缝合互通状态
    wbSubMode: 'wb_to_preset', // 'wb_to_preset' | 'preset_to_wb'
    wbAllNames: [],
    wbActiveSet: new Set(),
    wbSrcBookSearch: '',
    wbSrcBookName: '',
    wbSrcEntries: [],
    wbSrcLoading: false,
    wbSrcEntrySearch: '',
    wbSrcSelectedIds: new Set(),
    wbDstPresetSearch: '',
    wbDstPresets: new Set(),
    wbW2pEnableMode: 'keep', // 'keep' | 'all_on' | 'all_off'
    wbW2pPosMode: 'relative', // 'relative' | 'at_depth_4' | 'at_depth_1'
    wbW2pDupMode: 'skip', // 'skip' | 'keep_copy' | 'overwrite'
    wbW2pBaiBaiChoice: '__auto_wb__', // '__auto_wb__' | '__none__' | 'new' | 'name:...'
    wbW2pBaiBaiNewName: '',
    wbW2pBusy: false,
    wbP2wPresetName: '',
    wbP2wPrompts: [],
    wbP2wLoading: false,
    wbP2wEntrySearch: '',
    wbP2wSelectedIds: new Set(),
    wbP2wTargetMode: 'new', // 'new' | 'existing'
    wbP2wNewBookName: '',
    wbP2wDstBookSearch: '',
    wbP2wDstBookName: '',
    wbP2wTriggerMode: 'constant', // 'constant' | 'selective'
    wbP2wRelPos: 'before_character_definition', // 'before_character_definition' | 'after_character_definition' | 'before_author_note' | 'after_author_note' | 'at_depth_4'
    wbP2wEnableMode: 'keep', // 'keep' | 'all_on'
    wbP2wDupMode: 'skip', // 'skip' | 'keep_copy' | 'overwrite'
    wbP2wBusy: false,
    crossRegexLoading: false,
    crossRegexProgress: '',
    crossRegexResult: null,
    crossRegexSameCollapsed: true,
    crossRegexExpandedDiffKeys: new Set(),
    // AI 预设改写/自动拆分工坊状态
    aiMode: 'split', // 'split' | 'refine' | 'add' | 'audit'
    aiSelectedIds: new Set(),
    aiSourcePickerOpen: false,
    aiSourceSearch: '',
    aiExtraSourceText: '',
    aiInstruction: '',
    aiTargetCount: 0, // 0=由AI自动决定
    aiIsGenerating: false,
    aiRetryStatus: '',
    aiLastError: '',
    aiRawOutput: '',
    aiCards: [], // [{ id, selected, name, role, posType, depth, order, enabled, content }]
    aiWriteTargetPreset: '', // '' = 当前预设
    aiWriteBaiBaiChoice: '__none__',
    aiWriteBaiBaiNewName: '',
    aiWriteMode: 'keep_new', // 'keep_new' | 'similar_new' | 'overwrite'
    aiVersionTag: '修改版',
    aiRefPreset: '', // '' = 不额外选参考预设；可指定其他预设作为参考来源
    aiRefPrompts: [],
    aiRefLoading: false,
    aiRefSelectedIds: new Set(),
    aiRefPickerOpen: false,
    aiRefSearch: '',
    // v1.6.0: 全家桶公共字体库 & 自定义皮肤 & 二级弹窗状态
    localFontObjectUrl: '',
    localFontLoadedId: '',
    localFontLoading: false,
    sharedFonts: [],
    sharedFontsLoaded: false,
    cssSlotNameInput: '',
    aiHistoryPanelOpen: false,
    aiHistoryExpandedId: '',
    aiApiPanelOpen: false,
    aiEditingApiId: '',
    aiFetchedModels: [],
    includeApiKeyInBackup: false,
    crossScopeSearch: '',
    crossRefPreset: '',
    crossCompareTargets: new Set(),
    crossCompareSearch: '',
    crossCompareLoading: false,
    crossCompareProgress: '',
    crossCompareResult: null,
    crossCompareSameCollapsed: true,
    crossExpandedDiffKeys: new Set(),
    crossCompareGroupCollapsed: { diff: true, extra: true, missing: true },
    crossCompareSelectedDiffKeys: new Set(),
    crossCompareSelectedMissingKeys: new Set(),
    crossComparePreviewKeys: new Set(),
    // v2.1.0: 旧版预设 → 新版预设 升级迁移状态
    migrateOldPreset: '',
    migrateNewPreset: '',
    migrateOptSwitches: true,
    migrateOptSubPresets: true,
    migrateOptLocked: true,
    migrateBusy: false,
    migrateReport: null,
    migrateMissingCollapsed: true,
    lastMigrationUndo: null,
    crossBatchFind: '',
    crossBatchReplace: '',
    crossBatchScope: 'all',
    crossBatchCase: false,
    crossBatchLoading: false,
    crossBatchProgress: '',
    crossBatchPreview: null,
    crossBatchSelectedPresets: new Set(),
    crossMergeKey: null,
    crossMergeDraft: '',
    crossBatchExpandedPresets: new Set(),
    crossBatchEditTarget: null,
    showPresetExportBar: false,
    expandedSubIds: new Set(),
    showPresetAuditBar: false,
    batchMoveFolderId: '',
    batchNewFolderOpen: false,
    batchNewFolderName: '',
    batchNewFolderExclusive: false,
    crossFindQuery: '',
    crossFindLoading: false,
    crossFindProgress: '',
    crossFindResults: null,
    editingSubPreset: null,
    lastSubPresetUndo: null, // { presetName, subName, enabledMap: { [pid]: boolean } }
    subEntrySearch: '',
    replaceSubTab: 'single',
    selectedPromptId: null,
    singleDraftName: '',
    singleDraftContent: '',
    batchFind: '',
    batchReplace: '',
    batchScope: 'all',
    batchCaseSensitive: false,
    batchPreview: null,
    loading: false,
  };

  let inlineSaveTimer = null;
  let pendingPromptPatches = {};

  // ===== 酒馆助手预设 API 适配层（绝不修改采样参数如 temperature / top_p） =====
  function getPromptId(p) {
    return String(p?.id ?? p?.identifier ?? '');
  }

  function isSystemPrompt(p) {
    const id = getPromptId(p);
    return SYSTEM_PROMPT_IDS.has(id);
  }

  function isPlaceholderPrompt(p) {
    const id = getPromptId(p);
    return PLACEHOLDER_PROMPT_IDS.has(id) || Boolean(p?.marker);
  }

  function isProtectedPrompt(p) {
    return isSystemPrompt(p) || isPlaceholderPrompt(p);
  }

  function getPromptRole(p) {
    const r = p?.role;
    if (r === 'user' || r === 'assistant' || r === 'system') return r;
    return 'system';
  }

  function getPromptPositionInfo(p) {
    if (p?.position && typeof p.position === 'object') {
      if (p.position.type === 'in_chat') {
        return {
          type: 'in_chat',
          depth: Number.isFinite(Number(p.position.depth)) ? Number(p.position.depth) : 4,
          order: Number.isFinite(Number(p.position.order)) ? Number(p.position.order) : 100,
        };
      }
      return { type: 'relative', depth: 4, order: 100 };
    }
    if (Number(p?.injection_position) === 1) {
      return {
        type: 'in_chat',
        depth: Number.isFinite(Number(p?.injection_depth)) ? Number(p.injection_depth) : 4,
        order: Number.isFinite(Number(p?.injection_order)) ? Number(p.injection_order) : 100,
      };
    }
    return { type: 'relative', depth: 4, order: 100 };
  }

  function applyPromptPosition(p, posInfo) {
    if (posInfo.type === 'in_chat') {
      const depth = Number.isFinite(Number(posInfo.depth)) ? Number(posInfo.depth) : 4;
      const order = Number.isFinite(Number(posInfo.order)) ? Number(posInfo.order) : 100;
      p.position = { type: 'in_chat', depth, order };
      if ('injection_position' in p) p.injection_position = 1;
      if ('injection_depth' in p) p.injection_depth = depth;
      if ('injection_order' in p) p.injection_order = order;
    } else {
      p.position = { type: 'relative' };
      if ('injection_position' in p) p.injection_position = 0;
    }
  }

  const PR = {
    getAllNames() {
      const th = getTH();
      if (typeof th.getPresetNames === 'function') {
        const names = th.getPresetNames();
        return Array.isArray(names) ? names : [];
      }
      try {
        const ctx = getSTContext();
        const pm = ctx?.getPresetManager?.('openai');
        if (pm && typeof pm.getAllPresets === 'function') {
          return pm.getAllPresets() || [];
        }
      } catch {
        // ignore
      }
      return [];
    },

    getLoadedName() {
      const th = getTH();
      try {
        if (typeof th.getLoadedPresetName === 'function') {
          return th.getLoadedPresetName() || '';
        }
      } catch {
        // ignore
      }
      try {
        const ctx = getSTContext();
        const pm = ctx?.getPresetManager?.('openai');
        if (pm && typeof pm.getSelectedPresetName === 'function') {
          return pm.getSelectedPresetName() || '';
        }
      } catch {
        // ignore
      }
      return '';
    },

    async loadPreset(presetName) {
      const th = getTH();
      if (typeof th.loadPreset === 'function') {
        const ok = await th.loadPreset(presetName);
        return ok !== false;
      }
      notify('当前酒馆助手版本不支持一键切换主预设', 'warning');
      return false;
    },

    async getPrompts(presetName) {
      const th = getTH();
      if (typeof th.getPreset === 'function') {
        const isLoaded = presetName && presetName === PR.getLoadedName();
        let preset = null;
        if (isLoaded) {
          try {
            preset = await th.getPreset('in_use');
          } catch {
            preset = null;
          }
        }
        if (!preset || !Array.isArray(preset.prompts)) {
          preset = await th.getPreset(presetName);
        }
        if (preset && Array.isArray(preset.prompts)) {
          return preset.prompts.map((item) => JSON.parse(JSON.stringify(item)));
        }
        return [];
      }
      throw new Error('未检测到酒馆助手 getPreset 接口，请确认已安装最新酒馆助手');
    },

    presetWriteQueues: new Map(),

    // 只更新 prompts 数组，严禁改动 temperature / top_p 等采样参数；
    // 按 presetName 严格串行排队写入，杜绝连点开关并发覆盖弹回；
    // 若目标预设正是当前使用中的预设，同步写入 'in_use' 并温和刷新原生界面（默认不广播 OAI_PRESET_CHANGED_AFTER）
    async updatePrompts(presetName, updater, opts = {}) {
      const queueKey = String(presetName || '__default__');
      const prevTask = PR.presetWriteQueues.get(queueKey) || Promise.resolve();
      const runTask = prevTask
        .catch(() => {})
        .then(async () => {
          const th = getTH();
          const isLoaded = presetName && presetName === PR.getLoadedName();
          const deferRefresh = Boolean(opts && opts.deferRefresh);
          const emitPresetChanged = Boolean(opts && opts.emitPresetChanged);
          const renderOpt = deferRefresh ? { render: 'debounced' } : { render: 'immediate' };
          let finalPrompts = null;

          if (typeof th.updatePresetWith === 'function') {
            const updated = await th.updatePresetWith(
              presetName,
              (preset) => {
                const cur = Array.isArray(preset?.prompts) ? preset.prompts : [];
                const next = updater(cur.map((item) => JSON.parse(JSON.stringify(item))));
                finalPrompts = next;
                return { ...preset, prompts: next };
              },
              renderOpt
            );
            finalPrompts = finalPrompts || updated?.prompts || [];
          } else if (typeof th.getPreset === 'function' && typeof th.setPreset === 'function') {
            const preset = await th.getPreset(presetName);
            const cur = Array.isArray(preset?.prompts) ? preset.prompts : [];
            finalPrompts = updater(cur.map((item) => JSON.parse(JSON.stringify(item))));
            await th.setPreset(presetName, { prompts: finalPrompts }, renderOpt);
          } else if (typeof th.getPreset === 'function' && typeof th.replacePreset === 'function') {
            const preset = await th.getPreset(presetName);
            const cur = Array.isArray(preset?.prompts) ? preset.prompts : [];
            finalPrompts = updater(cur.map((item) => JSON.parse(JSON.stringify(item))));
            await th.replacePreset(presetName, { ...preset, prompts: finalPrompts }, renderOpt);
          } else {
            throw new Error('未检测到酒馆助手预设写入接口（updatePresetWith / setPreset）');
          }

          if (isLoaded && Array.isArray(finalPrompts)) {
            try {
              if (typeof th.setPreset === 'function') {
                await th.setPreset('in_use', { prompts: finalPrompts }, renderOpt);
              } else if (typeof th.updatePresetWith === 'function') {
                await th.updatePresetWith('in_use', (p) => ({ ...p, prompts: finalPrompts }), renderOpt);
              }
            } catch {
              // ignore if in_use already synced by presetName
            }
            if (!deferRefresh) {
              triggerNativePresetUIRefresh(presetName, { emitPresetChanged });
            }
          }

          return finalPrompts;
        });

      const tracked = runTask
        .catch(() => {})
        .finally(() => {
          if (PR.presetWriteQueues.get(queueKey) === tracked) {
            PR.presetWriteQueues.delete(queueKey);
          }
        });
      PR.presetWriteQueues.set(queueKey, tracked);
      return runTask;
    },
  };

  // ===== 柏宝箱预设条目分组（extensions.baibaiToolkit.presetPromptGroups）精准读写层 =====
  function getLiveActiveBaiBaiGroupState() {
    try {
      const ctx = getSTContext();
      const candidates = [
        WIN.oai_settings?.extensions?.baibaiToolkit?.presetPromptGroups,
        ctx?.chatCompletionSettings?.extensions?.baibaiToolkit?.presetPromptGroups,
        WIN.promptManager?.serviceSettings?.extensions?.baibaiToolkit?.presetPromptGroups,
        ctx?.promptManager?.serviceSettings?.extensions?.baibaiToolkit?.presetPromptGroups,
      ];
      for (const c of candidates) {
        if (c && typeof c === 'object' && Array.isArray(c.groups)) {
          return JSON.parse(JSON.stringify(c));
        }
      }
    } catch {
      // ignore
    }
    return null;
  }

  function getLiveActiveBaiBaiFavorites() {
    try {
      const ctx = getSTContext();
      const candidates = [
        WIN.oai_settings?.extensions?.baibaiToolkit?.presetPromptFavorites,
        ctx?.chatCompletionSettings?.extensions?.baibaiToolkit?.presetPromptFavorites,
        WIN.promptManager?.serviceSettings?.extensions?.baibaiToolkit?.presetPromptFavorites,
        ctx?.promptManager?.serviceSettings?.extensions?.baibaiToolkit?.presetPromptFavorites,
      ];
      for (const c of candidates) {
        if (Array.isArray(c)) return c.map(String);
        if (c && typeof c === 'object' && Array.isArray(c.promptIds)) return c.promptIds.map(String);
      }
    } catch {
      // ignore
    }
    return [];
  }

  function normalizeBaiBaiGroupStateObj(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const seen = new Set();
    const groups = (Array.isArray(src.groups) ? src.groups : [])
      .filter((g) => g && typeof g === 'object' && g.id)
      .map((g, idx) => ({
        id: String(g.id),
        name: String(g.name || '未命名分组'),
        order: Number.isFinite(Number(g.order)) ? Number(g.order) : idx,
        collapsed: Boolean(g.collapsed),
        enabled: g.enabled !== false,
      }))
      .sort((a, b) => a.order - b.order)
      .filter((g) => {
        if (seen.has(g.id)) return false;
        seen.add(g.id);
        return true;
      })
      .map((g, idx) => ({ ...g, order: idx }));

    const validGroupIds = new Set(groups.map((g) => g.id));
    const prompts = {};
    const rawPrompts = src.prompts && typeof src.prompts === 'object' ? src.prompts : {};
    for (const [pid, meta] of Object.entries(rawPrompts)) {
      const gid = meta && typeof meta === 'object' ? String(meta.groupId || '') : '';
      if (gid && validGroupIds.has(gid)) {
        prompts[pid] = { ...meta, groupId: gid };
      }
    }
    return { groups, prompts };
  }

  function getNativePresetByName(pm, presetName) {
    if (!pm || !presetName) return null;
    try {
      if (typeof pm.getCompletionPresetByName === 'function') {
        const direct = pm.getCompletionPresetByName(presetName);
        if (direct && typeof direct === 'object') return direct;
      }
      const pl = typeof pm.getPresetList === 'function' ? pm.getPresetList() : null;
      const presets = pl?.presets;
      if (Array.isArray(presets)) {
        const names = pl?.preset_names;
        if (names && !Array.isArray(names) && typeof names === 'object' && names[presetName] !== undefined) {
          const idx = Number(names[presetName]);
          if (Number.isInteger(idx) && presets[idx]) return presets[idx];
        } else if (Array.isArray(names)) {
          const idx = names.indexOf(presetName);
          if (idx >= 0 && presets[idx]) return presets[idx];
        }
        const byProp = presets.find((p) => p && typeof p === 'object' && (p.name === presetName || p.preset_name === presetName));
        if (byProp) return byProp;
      } else if (presets && typeof presets === 'object' && presets[presetName]) {
        return presets[presetName];
      }
    } catch {
      // ignore
    }
    return null;
  }

  function getPresetExtensionsBaiBaiSync(presetName) {
    try {
      const isLoaded = presetName && presetName === PR.getLoadedName();
      if (isLoaded) {
        const live = getLiveActiveBaiBaiGroupState();
        if (live) {
          return {
            state: normalizeBaiBaiGroupStateObj(live),
            favorites: getLiveActiveBaiBaiFavorites(),
          };
        }
      }
      const ctx = getSTContext();
      const pm = ctx?.getPresetManager?.('openai');
      const rawPreset = getNativePresetByName(pm, presetName);
      const bbNode =
        rawPreset?.extensions?.baibaiToolkit ||
        (typeof pm?.readPresetExtensionField === 'function'
          ? pm.readPresetExtensionField({ path: 'baibaiToolkit', name: presetName })
          : null);
      if (bbNode && typeof bbNode === 'object') {
        const favRaw = bbNode.presetPromptFavorites;
        const favs = Array.isArray(favRaw)
          ? favRaw.map(String)
          : favRaw && typeof favRaw === 'object' && Array.isArray(favRaw.promptIds)
          ? favRaw.promptIds.map(String)
          : [];
        return {
          state: normalizeBaiBaiGroupStateObj(bbNode.presetPromptGroups),
          favorites: favs,
        };
      }
    } catch {
      // ignore
    }
    return null;
  }

  async function loadBaiBaiGroupsForPreset(presetName, force = false) {
    if (!presetName) return { groups: [], prompts: {}, favorites: [] };
    const cached = state.baibaiGroupsCache[presetName];
    if (!force && cached && (cached.groups.length > 0 || cached.favorites.length > 0)) {
      return cached;
    }
    const syncRes = getPresetExtensionsBaiBaiSync(presetName);
    if (syncRes && (syncRes.state.groups.length > 0 || syncRes.favorites.length > 0)) {
      const packed = { ...syncRes.state, favorites: syncRes.favorites };
      state.baibaiGroupsCache[presetName] = packed;
      return packed;
    }
    try {
      const th = getTH();
      if (typeof th.getPreset === 'function') {
        const isLoaded = presetName === PR.getLoadedName();
        let raw = null;
        if (isLoaded) {
          try {
            raw = await th.getPreset('in_use');
          } catch {
            raw = null;
          }
        }
        if (!raw) raw = await th.getPreset(presetName);
        const bbNode = raw?.extensions?.baibaiToolkit;
        if (bbNode && typeof bbNode === 'object') {
          const favRaw = bbNode.presetPromptFavorites;
          const favs = Array.isArray(favRaw)
            ? favRaw.map(String)
            : favRaw && typeof favRaw === 'object' && Array.isArray(favRaw.promptIds)
            ? favRaw.promptIds.map(String)
            : [];
          const packed = { ...normalizeBaiBaiGroupStateObj(bbNode.presetPromptGroups), favorites: favs };
          state.baibaiGroupsCache[presetName] = packed;
          return packed;
        }
      }
    } catch {
      // ignore
    }
    delete state.baibaiGroupsCache[presetName];
    return { groups: [], prompts: {}, favorites: [] };
  }

  async function preloadBaiBaiGroupsForPresets(presetNames) {
    const names = Array.from(new Set((presetNames || []).filter(Boolean)));
    await Promise.all(names.map((n) => loadBaiBaiGroupsForPreset(n, false)));
  }


  function getSubPresetUnknownRule() {
    const v = state.store?.subPresetUnknownRule;
    return v === 'on' || v === 'keep' ? v : 'off';
  }

  // ===== v2.2.0: 原生 prompt_order 排序与安全落盘引擎（支持单条/批量、柏宝箱归位、一键撤销）=====
  function applyOrderMoveToIdList(idList, moveIds, position, targetId) {
    const list = (idList || []).map((x) => String(x || '').trim()).filter(Boolean);
    const moveSet = new Set((moveIds || []).map((x) => String(x || '').trim()).filter(Boolean));
    if (moveSet.size === 0 || list.length === 0) return list;

    const moving = [];
    const kept = [];
    for (const id of list) {
      if (moveSet.has(id)) moving.push(id);
      else kept.push(id);
    }
    if (moving.length === 0) return list;

    if (position === 'top') {
      return [...moving, ...kept];
    }
    if (position === 'bottom') {
      return [...kept, ...moving];
    }
    const cleanTarget = String(targetId || '').trim();
    const tIdx = kept.indexOf(cleanTarget);
    if (tIdx < 0) {
      return position === 'before' ? [...moving, ...kept] : [...kept, ...moving];
    }
    const insertIdx = position === 'before' ? tIdx : tIdx + 1;
    kept.splice(insertIdx, 0, ...moving);
    return kept;
  }

  function applyOrderToPromptOrderContainer(container, moveIds, position, targetId, exactOrder) {
    if (!container || typeof container !== 'object' || !Array.isArray(container.prompt_order)) return false;
    let changed = false;
    const exactRank = Array.isArray(exactOrder) && exactOrder.length > 0
      ? new Map(exactOrder.map((id, i) => [String(id), i]))
      : null;

    for (const block of container.prompt_order) {
      if (!block || !Array.isArray(block.order) || block.order.length === 0) continue;
      if (exactRank) {
        const nextOrder = block.order.slice().sort((a, b) => {
          const ra = exactRank.has(String(a?.identifier || '')) ? exactRank.get(String(a?.identifier || '')) : 999999;
          const rb = exactRank.has(String(b?.identifier || '')) ? exactRank.get(String(b?.identifier || '')) : 999999;
          return ra - rb;
        });
        block.order = nextOrder;
        changed = true;
        continue;
      }
      const curIds = block.order.map((item) => String(item?.identifier || ''));
      const nextIds = applyOrderMoveToIdList(curIds, moveIds, position, targetId);
      const itemMap = new Map();
      block.order.forEach((item) => {
        const id = String(item?.identifier || '');
        if (!itemMap.has(id)) itemMap.set(id, []);
        itemMap.get(id).push(item);
      });
      const rebuilt = [];
      for (const id of nextIds) {
        const bucket = itemMap.get(id);
        if (bucket && bucket.length > 0) rebuilt.push(bucket.shift());
      }
      for (const bucket of itemMap.values()) {
        while (bucket.length > 0) rebuilt.push(bucket.shift());
      }
      block.order = rebuilt;
      changed = true;
    }
    return changed;
  }

  async function reorderPromptsInPreset(presetName, moveOps = {}) {
    if (!presetName) return false;
    const ids = Array.isArray(moveOps.ids) ? moveOps.ids.map((x) => String(x || '').trim()).filter(Boolean) : [];
    const position = moveOps.position || 'after';
    const targetId = moveOps.targetId ? String(moveOps.targetId).trim() : '';
    const exactOrder = Array.isArray(moveOps.exactOrder) ? moveOps.exactOrder.map(String) : null;
    if (!exactOrder && ids.length === 0) return false;

    const ctx = getSTContext();
    const pmApi = ctx?.getPresetManager?.('openai') || null;
    const isLoaded = presetName === PR.getLoadedName();
    const nativeRawBefore = getNativePresetByName(pmApi, presetName);

    // 1) 记录排序前快照以便「↩️ 撤销上次排序」
    const curPrompts = await PR.getPrompts(presetName);
    const prevIdsOrder = curPrompts.map((p) => getPromptId(p));
    let prevNativePromptOrder = null;
    if (isLoaded && Array.isArray(WIN.oai_settings?.prompt_order)) {
      prevNativePromptOrder = JSON.parse(JSON.stringify(WIN.oai_settings.prompt_order));
    } else if (Array.isArray(nativeRawBefore?.prompt_order)) {
      prevNativePromptOrder = JSON.parse(JSON.stringify(nativeRawBefore.prompt_order));
    }
    const prevBaiBaiState = state.baibaiGroupsCache[presetName]
      ? JSON.parse(JSON.stringify(state.baibaiGroupsCache[presetName]))
      : null;

    const nextIdsOrder = exactOrder
      ? exactOrder.slice()
      : applyOrderMoveToIdList(prevIdsOrder, ids, position, targetId);

    const orderChanged =
      nextIdsOrder.length === prevIdsOrder.length &&
      nextIdsOrder.some((id, idx) => id !== prevIdsOrder[idx]);

    // 2) 更新提示词列表顺序（绝不动采样参数）
    if (orderChanged || exactOrder) {
      const rankMap = new Map(nextIdsOrder.map((id, i) => [id, i]));
      await PR.updatePrompts(
        presetName,
        (list) => {
          const copy = list.slice();
          copy.sort((a, b) => {
            const ra = rankMap.has(getPromptId(a)) ? rankMap.get(getPromptId(a)) : 999999;
            const rb = rankMap.has(getPromptId(b)) ? rankMap.get(getPromptId(b)) : 999999;
            return ra - rb;
          });
          return copy;
        },
        { deferRefresh: true }
      );
    }

    // 3) 同步原生 prompt_order（当前激活预设 + 原生 PresetManager.savePreset 真落盘）
    let targetGroupSpec = null;
    if (moveOps.syncBaiBaiGroup && (moveOps.targetBaiBaiGroupId || moveOps.targetBaiBaiGroupName)) {
      targetGroupSpec = moveOps.targetBaiBaiGroupId
        ? { mode: 'existing', groupId: moveOps.targetBaiBaiGroupId, groupName: moveOps.targetBaiBaiGroupName || '', createIfMissing: false }
        : { mode: 'existing', groupName: moveOps.targetBaiBaiGroupName, createIfMissing: true };
    }

    if (isLoaded) {
      try {
        const liveTargets = [
          WIN.oai_settings,
          ctx?.chatCompletionSettings,
          WIN.promptManager?.serviceSettings,
          ctx?.promptManager?.serviceSettings,
        ];
        for (const obj of liveTargets) {
          if (!obj || typeof obj !== 'object') continue;
          if (moveOps.restoreNativePromptOrder && Array.isArray(moveOps.restoreNativePromptOrder)) {
            obj.prompt_order = JSON.parse(JSON.stringify(moveOps.restoreNativePromptOrder));
          } else {
            applyOrderToPromptOrderContainer(obj, ids, position, targetId, exactOrder);
          }
        }
      } catch (err) {
        console.warn('[NNPR] 同步实时 oai_settings.prompt_order 异常:', err);
      }
    }

    try {
      const rawPreset = getNativePresetByName(pmApi, presetName);
      if (rawPreset && typeof rawPreset === 'object') {
        const toSave = JSON.parse(JSON.stringify(rawPreset));
        if (isLoaded && WIN.oai_settings && Array.isArray(WIN.oai_settings.prompt_order)) {
          toSave.prompt_order = JSON.parse(JSON.stringify(WIN.oai_settings.prompt_order));
        } else if (moveOps.restoreNativePromptOrder && Array.isArray(moveOps.restoreNativePromptOrder)) {
          toSave.prompt_order = JSON.parse(JSON.stringify(moveOps.restoreNativePromptOrder));
        } else {
          applyOrderToPromptOrderContainer(toSave, ids, position, targetId, exactOrder);
        }
        if (Array.isArray(toSave.prompt_order)) {
          rawPreset.prompt_order = JSON.parse(JSON.stringify(toSave.prompt_order));
        }
        if (typeof pmApi?.savePreset === 'function') {
          await pmApi.savePreset(presetName, toSave, { skipUpdate: false });
        }
      }
    } catch (err) {
      console.warn(`[NNPR] 原生 PresetManager.savePreset 排序落盘 ${presetName} 异常:`, err);
    }

    // 4) 若勾选同步归入目标柏宝箱文件夹，写入 extensions.baibaiToolkit.presetPromptGroups 后再把顺序精确归位
    if (targetGroupSpec && ids.length > 0) {
      await assignPromptsToBaiBaiGroup(presetName, ids, targetGroupSpec);
      // 再次精确锁定到 targetId 上/下方，避免 assignPromptsToBaiBaiGroup 把条目放到了文件夹底部
      if (targetId && (position === 'before' || position === 'after')) {
        if (isLoaded) {
          const liveTargets = [
            WIN.oai_settings,
            ctx?.chatCompletionSettings,
            WIN.promptManager?.serviceSettings,
            ctx?.promptManager?.serviceSettings,
          ];
          liveTargets.forEach((obj) => applyOrderToPromptOrderContainer(obj, ids, position, targetId, null));
        }
        try {
          const rawPreset = getNativePresetByName(pmApi, presetName);
          if (rawPreset && typeof rawPreset === 'object') {
            const toSave = JSON.parse(JSON.stringify(rawPreset));
            if (isLoaded && Array.isArray(WIN.oai_settings?.prompt_order)) {
              toSave.prompt_order = JSON.parse(JSON.stringify(WIN.oai_settings.prompt_order));
            } else {
              applyOrderToPromptOrderContainer(toSave, ids, position, targetId, null);
            }
            if (Array.isArray(toSave.prompt_order)) {
              rawPreset.prompt_order = JSON.parse(JSON.stringify(toSave.prompt_order));
            }
            if (typeof pmApi?.savePreset === 'function') {
              await pmApi.savePreset(presetName, toSave, { skipUpdate: false });
            }
          }
        } catch { /* ignore */ }
      }
    } else if (isLoaded) {
      triggerNativePresetUIRefresh(presetName, { emitPresetChanged: true });
    }

    if (moveOps.recordUndo !== false) {
      state.lastReorderUndo = {
        presetName,
        promptIdsOrder: prevIdsOrder,
        nativePromptOrder: prevNativePromptOrder,
        baibaiGroupState: prevBaiBaiState,
        label: moveOps.label || '排序',
        time: Date.now(),
      };
    }

    if (state.currentPreset === presetName) {
      state.prompts = await PR.getPrompts(presetName);
      try { await loadBaiBaiGroupsForPreset(presetName, true); } catch (_) {}
    }
    return true;
  }

  async function undoLastReorder() {
    const undo = state.lastReorderUndo;
    if (!undo || !undo.presetName) {
      notify('当前没有可撤销的排序记录', 'info');
      return;
    }
    try {
      await reorderPromptsInPreset(undo.presetName, {
        exactOrder: undo.promptIdsOrder,
        restoreNativePromptOrder: undo.nativePromptOrder,
        recordUndo: false,
      });
      if (undo.baibaiGroupState) {
        state.baibaiGroupsCache[undo.presetName] = JSON.parse(JSON.stringify(undo.baibaiGroupState));
      }
      state.lastReorderUndo = null;
      notify('已撤销上次排序（原顺序已无损恢复）', 'success');
      renderModalContent(true);
    } catch (err) {
      notify(`撤销排序失败：${err.message}`, 'error');
    }
  }

  function openMoveToPositionModal(moveIds) {
    const presetName = state.currentPreset;
    const cleanIds = Array.from(new Set((moveIds || []).map((x) => String(x || '').trim()).filter(Boolean)));
    if (!presetName || cleanIds.length === 0) {
      notify('请先选择要移动的条目', 'warning');
      return;
    }
    const moveSet = new Set(cleanIds);
    const old = DOC.getElementById('nnpr-move-to-modal');
    if (old) old.remove();

    const isLight = state.store.theme === 'light';
    const wrap = DOC.createElement('div');
    wrap.id = 'nnpr-move-to-modal';
    wrap.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'right:0',
      'bottom:0',
      'width:100vw',
      'height:var(--tt-base-viewport-height, 100dvh)',
      'max-height:100vh',
      'z-index:2147483004',
      'background:rgba(0,0,0,0.58)',
      'display:flex',
      'align-items:flex-start',
      'justify-content:center',
      'overflow-y:auto',
      '-webkit-overflow-scrolling:touch',
      'padding:max(16px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) 12px max(16px, var(--tt-inset-bottom, env(safe-area-inset-bottom, 0px)))',
      'box-sizing:border-box',
      'backdrop-filter:blur(6px)',
    ].join(';') + ';';

    const boxBg = isLight ? 'rgba(252,253,255,0.98)' : 'rgba(24,28,44,0.96)';
    const boxFg = isLight ? '#1d2233' : '#f3f5fa';
    const borderCol = isLight ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.18)';
    const btnCss = `padding:6px 10px;border-radius:9px;border:1px solid ${borderCol};background:${isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.10)'};color:${boxFg};font-size:12px;cursor:pointer;`;
    const primaryBtnCss = `padding:6px 11px;border-radius:9px;border:1px solid rgba(110,150,255,0.55);background:${isLight ? 'rgba(62,110,235,0.18)' : 'rgba(110,150,255,0.34)'};color:${boxFg};font-size:12px;font-weight:600;cursor:pointer;`;

    const bbCache = state.baibaiGroupsCache[presetName];
    const getGroupOfPid = (pid) => {
      if (!bbCache || !Array.isArray(bbCache.groups)) return null;
      const gid = bbCache.prompts?.[pid]?.groupId;
      if (!gid) return null;
      return bbCache.groups.find((g) => g.id === gid) || null;
    };

    let searchQ = '';
    let selectedTargetId = '';
    let syncFolderChecked = true;
    let savedListScroll = 0;
    let mtComposing = false;

    const firstMoving = state.prompts.find((p) => getPromptId(p) === cleanIds[0]);
    const titleLabel =
      cleanIds.length === 1
        ? `📍 移动「${firstMoving?.name || cleanIds[0]}」到…`
        : `📍 批量移动已选 ${cleanIds.length} 条到…`;

    wrap.innerHTML = `
      <div style="width:100%;max-width:460px;margin:auto 0;flex-shrink:0;background:${boxBg};color:${boxFg};border-radius:16px;padding:14px;border:1px solid ${borderCol};box-shadow:0 18px 42px rgba(0,0,0,0.45);display:flex;flex-direction:column;gap:9px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <strong style="font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(titleLabel)}</strong>
          <button type="button" style="${btnCss}" data-mt="close">关闭</button>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" style="${btnCss};flex:1;" data-mt="top">🔝 移到最顶</button>
          <button type="button" style="${btnCss};flex:1;" data-mt="bottom">🔚 移到最底</button>
        </div>
        <input type="text" id="nnpr-mt-search" value="" placeholder="搜索目标条目标题或柏宝箱文件夹名..." style="width:100%;box-sizing:border-box;padding:7px 9px;border-radius:10px;border:1px solid ${borderCol};background:${isLight ? '#fff' : 'rgba(255,255,255,0.08)'};color:${boxFg};font-size:13px;" />
        <div id="nnpr-move-to-list" data-scroll-key="move-to-list" style="display:flex;flex-direction:column;gap:5px;max-height:42dvh;overflow-y:auto;"></div>
        <div id="nnpr-mt-folder-slot"></div>
        <div id="nnpr-mt-footer" style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;padding-top:4px;border-top:1px dashed ${borderCol};"></div>
      </div>
    `;

    const renderInner = () => {
      const listEl = wrap.querySelector('#nnpr-move-to-list');
      if (listEl) savedListScroll = listEl.scrollTop;

      const q = searchQ.trim().toLowerCase();
      const candidates = state.prompts
        .map((p, idx) => ({ p, idx: idx + 1, pid: getPromptId(p), grp: getGroupOfPid(getPromptId(p)) }))
        .filter((it) => !moveSet.has(it.pid))
        .filter((it) => !q || (it.p.name || '').toLowerCase().includes(q) || (it.grp?.name || '').toLowerCase().includes(q));

      if (listEl) {
        listEl.innerHTML =
          candidates.length === 0
            ? '<div style="padding:14px;text-align:center;font-size:12px;opacity:0.7;flex-shrink:0;">没有可选的目标条目</div>'
            : candidates
                .map((it) => {
                  const active = selectedTargetId === it.pid;
                  return `
                    <div data-mt="pick" data-id="${escapeHtml(it.pid)}" style="display:flex;align-items:center;gap:6px;padding:7px 9px;border-radius:9px;cursor:pointer;font-size:12.5px;flex-shrink:0;border:1px solid ${active ? 'rgba(110,150,255,0.8)' : borderCol};background:${active ? (isLight ? 'rgba(62,110,235,0.14)' : 'rgba(110,150,255,0.24)') : (isLight ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.05)')};">
                      <span style="opacity:0.65;font-size:11px;min-width:26px;flex-shrink:0;">#${it.idx}</span>
                      <span style="flex-shrink:0;">${it.p.enabled ? '🟢' : '⚪'}</span>
                      <span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(it.p.name || it.pid)}</span>
                      ${it.grp ? `<span style="font-size:10.5px;padding:1px 6px;border-radius:999px;background:rgba(130,170,255,0.2);flex-shrink:0;">📁 ${escapeHtml(it.grp.name)}</span>` : ''}
                    </div>
                  `;
                })
                .join('');
        listEl.scrollTop = savedListScroll;
      }

      const targetGrp = selectedTargetId ? getGroupOfPid(selectedTargetId) : null;
      const folderSlot = wrap.querySelector('#nnpr-mt-folder-slot');
      if (folderSlot) {
        folderSlot.innerHTML = targetGrp
          ? `<label style="display:flex;align-items:center;gap:6px;font-size:12px;padding:6px 8px;border-radius:8px;background:rgba(130,170,255,0.12);cursor:pointer;">
              <input type="checkbox" id="nnpr-mt-sync-grp" ${syncFolderChecked ? 'checked' : ''} />
              <span>同步归入柏宝箱文件夹「<b>${escapeHtml(targetGrp.name)}</b>」</span>
            </label>`
          : '';
        const chk = folderSlot.querySelector('#nnpr-mt-sync-grp');
        if (chk) {
          chk.addEventListener('change', (ev) => {
            syncFolderChecked = Boolean(ev.target.checked);
          });
        }
      }

      const footerEl = wrap.querySelector('#nnpr-mt-footer');
      if (footerEl) {
        footerEl.innerHTML = `
          <button type="button" style="${primaryBtnCss};flex:1;opacity:${selectedTargetId ? '1' : '0.45'};" data-mt="before" ${selectedTargetId ? '' : 'disabled'}>⬆️ 插到它上方</button>
          <button type="button" style="${primaryBtnCss};flex:1;opacity:${selectedTargetId ? '1' : '0.45'};" data-mt="after" ${selectedTargetId ? '' : 'disabled'}>⬇️ 插到它下方</button>
        `;
      }
    };

    const sInput = wrap.querySelector('#nnpr-mt-search');
    if (sInput) {
      sInput.addEventListener('compositionstart', () => {
        mtComposing = true;
      });
      sInput.addEventListener('compositionend', (ev) => {
        mtComposing = false;
        searchQ = ev.target.value;
        savedListScroll = 0;
        renderInner();
      });
      sInput.addEventListener('input', (ev) => {
        searchQ = ev.target.value;
        if (!mtComposing) {
          savedListScroll = 0;
          renderInner();
        }
      });
    }

    const doMove = async (pos) => {
      const targetGrp = selectedTargetId ? getGroupOfPid(selectedTargetId) : null;
      await reorderPromptsInPreset(presetName, {
        ids: cleanIds,
        targetId: selectedTargetId,
        position: pos,
        syncBaiBaiGroup: Boolean(targetGrp && syncFolderChecked && (pos === 'before' || pos === 'after')),
        targetBaiBaiGroupId: targetGrp?.id || '',
        targetBaiBaiGroupName: targetGrp?.name || '',
        label: pos === 'top' ? '移到最顶' : pos === 'bottom' ? '移到最底' : '精准移动',
      });
      wrap.remove();
      notify(
        pos === 'top'
          ? `已将 ${cleanIds.length} 条移到最顶（未动采样参数）`
          : pos === 'bottom'
          ? `已将 ${cleanIds.length} 条移到最底（未动采样参数）`
          : `已将 ${cleanIds.length} 条插到目标${pos === 'before' ? '上方' : '下方'}${targetGrp && syncFolderChecked ? `并归入「${targetGrp.name}」` : ''}`,
        'success'
      );
      renderModalContent(true);
    };

    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) { wrap.remove(); return; }
      const btn = e.target.closest('[data-mt]');
      if (!btn) return;
      const act = btn.dataset.mt;
      if (act === 'close') { wrap.remove(); }
      else if (act === 'pick') {
        selectedTargetId = btn.dataset.id || '';
        renderInner();
      } else if (act === 'top') { doMove('top'); }
      else if (act === 'bottom') { doMove('bottom'); }
      else if (act === 'before' && selectedTargetId) { doMove('before'); }
      else if (act === 'after' && selectedTargetId) { doMove('after'); }
    });

    renderInner();
    (DOC.documentElement || DOC.body).appendChild(wrap);
  }

  // 在酒馆原生 prompt_order 中把新增条目挪到目标柏宝箱文件夹最后一个成员正下方（与柏宝箱全局添加一致）
  function placePromptIdsAtGroupBottomInPromptOrder(container, targetGroupId, groupState, insertedIds) {
    if (!container || typeof container !== 'object' || !Array.isArray(container.prompt_order)) return false;
    const cleanInserted = (insertedIds || []).map((x) => String(x || '').trim()).filter(Boolean);
    if (cleanInserted.length === 0) return false;
    const insertedSet = new Set(cleanInserted);
    const existingMemberSet = new Set();
    for (const [pid, meta] of Object.entries(groupState?.prompts || {})) {
      if (meta && meta.groupId === targetGroupId && !insertedSet.has(pid)) {
        existingMemberSet.add(pid);
      }
    }
    if (existingMemberSet.size === 0) return false;

    let changed = false;
    for (const block of container.prompt_order) {
      if (!block || !Array.isArray(block.order) || block.order.length === 0) continue;
      // 提取新插入的 order 项
      const movedEntries = [];
      const kept = [];
      for (const item of block.order) {
        const id = String(item?.identifier || '');
        if (insertedSet.has(id)) {
          movedEntries.push(item);
        } else {
          kept.push(item);
        }
      }
      if (movedEntries.length === 0) continue;
      // 保持 cleanInserted 的顺序
      movedEntries.sort(
        (a, b) => cleanInserted.indexOf(String(a?.identifier || '')) - cleanInserted.indexOf(String(b?.identifier || ''))
      );
      let lastMemberIdx = -1;
      for (let i = 0; i < kept.length; i++) {
        if (existingMemberSet.has(String(kept[i]?.identifier || ''))) {
          lastMemberIdx = i;
        }
      }
      if (lastMemberIdx >= 0) {
        kept.splice(lastMemberIdx + 1, 0, ...movedEntries);
        block.order = kept;
        changed = true;
      }
    }
    return changed;
  }

  // 把指定 promptIds 写入目标预设的 extensions.baibaiToolkit.presetPromptGroups，
  // 同步调整 prompt_order 到目标文件夹底部，并通过酒馆原生 PresetManager.savePreset 真正落盘（绝不改动采样参数）
  async function assignPromptsToBaiBaiGroup(presetName, promptIds, groupSpec) {
    if (!presetName || !Array.isArray(promptIds) || promptIds.length === 0) return null;
    if (!groupSpec || groupSpec.mode === 'none') return null;

    const th = getTH();
    const ctx = getSTContext();
    const isLoaded = presetName === PR.getLoadedName();
    const cleanPromptIds = promptIds.map((x) => String(x || '').trim()).filter(Boolean);
    if (cleanPromptIds.length === 0) return null;

    const pmApi = ctx?.getPresetManager?.('openai') || null;
    const getNativeRawPreset = () => getNativePresetByName(pmApi, presetName);

    // 1) 从最权威的来源读取当前柏宝箱分组状态（激活预设优先读 oai_settings 实时态，其次读原生预设对象，最后读缓存）
    let baseGroupState = null;
    if (isLoaded) {
      baseGroupState = getLiveActiveBaiBaiGroupState();
    }
    const nativeRawBefore = getNativeRawPreset();
    if (!baseGroupState && nativeRawBefore?.extensions?.baibaiToolkit?.presetPromptGroups) {
      baseGroupState = nativeRawBefore.extensions.baibaiToolkit.presetPromptGroups;
    }
    if (!baseGroupState && state.baibaiGroupsCache[presetName]) {
      baseGroupState = state.baibaiGroupsCache[presetName];
    }
    if (!baseGroupState && typeof th.getPreset === 'function') {
      try {
        const thRaw = await th.getPreset(presetName);
        if (thRaw?.extensions?.baibaiToolkit?.presetPromptGroups) {
          baseGroupState = thRaw.extensions.baibaiToolkit.presetPromptGroups;
        }
      } catch {
        // ignore
      }
    }

    const curState = normalizeBaiBaiGroupStateObj(baseGroupState);
    let targetGroup = null;
    if (groupSpec.mode === 'existing' && groupSpec.groupId) {
      targetGroup = curState.groups.find((g) => g.id === groupSpec.groupId) || null;
    }
    if (!targetGroup && groupSpec.groupName) {
      const cleanTargetName = String(groupSpec.groupName).trim();
      if (cleanTargetName) {
        if (!groupSpec.forceNew) {
          targetGroup = curState.groups.find((g) => g.name.trim() === cleanTargetName) || null;
        }
        if (!targetGroup && (groupSpec.mode === 'new' || groupSpec.createIfMissing || groupSpec.forceNew)) {
          targetGroup = {
            id: `nnbb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
            name: cleanTargetName,
            order: curState.groups.length,
            collapsed: false,
            enabled: true,
          };
          curState.groups.push(targetGroup);
        }
      }
    }
    if (!targetGroup) {
      if (isLoaded) triggerNativePresetUIRefresh(presetName);
      return null;
    }

    const resolvedGroupName = targetGroup.name;
    for (const pid of cleanPromptIds) {
      curState.prompts[pid] = {
        ...(curState.prompts[pid] || {}),
        groupId: targetGroup.id,
      };
    }
    const finalGroupState = normalizeBaiBaiGroupStateObj(curState);

    // 2) 更新本地缓存
    const prevCache = state.baibaiGroupsCache[presetName] || { favorites: [] };
    state.baibaiGroupsCache[presetName] = { ...finalGroupState, favorites: prevCache.favorites || [] };

    // 3) 若目标预设正在使用中，先同步写入内存中的 oai_settings / promptManager.serviceSettings（包括 extensions 和 prompt_order 文件夹底部定位）
    if (isLoaded) {
      try {
        const liveTargets = [
          WIN.oai_settings,
          ctx?.chatCompletionSettings,
          WIN.promptManager?.serviceSettings,
          ctx?.promptManager?.serviceSettings,
        ];
        for (const obj of liveTargets) {
          if (!obj || typeof obj !== 'object') continue;
          if (!obj.extensions || typeof obj.extensions !== 'object') obj.extensions = {};
          if (!obj.extensions.baibaiToolkit || typeof obj.extensions.baibaiToolkit !== 'object') {
            obj.extensions.baibaiToolkit = {};
          }
          obj.extensions.baibaiToolkit.presetPromptGroups = JSON.parse(JSON.stringify(finalGroupState));
          placePromptIdsAtGroupBottomInPromptOrder(obj, targetGroup.id, finalGroupState, cleanPromptIds);
        }
      } catch (err) {
        console.warn('[NNPR] 同步实时 oai_settings 分组态异常:', err);
      }
    }

    // 4) 核心修复：直接通过酒馆原生 PresetManager.savePreset 落盘完整 preset（避免 TavernHelper 过滤 extensions.baibaiToolkit）
    let savedViaNative = false;
    try {
      const rawPreset = getNativeRawPreset();
      if (rawPreset && typeof rawPreset === 'object') {
        const toSave = JSON.parse(JSON.stringify(rawPreset));
        // 若是当前激活预设，合并最新的 prompts 与 prompt_order，防止覆盖刚写入的新条目
        if (isLoaded && WIN.oai_settings) {
          if (Array.isArray(WIN.oai_settings.prompts)) {
            toSave.prompts = JSON.parse(JSON.stringify(WIN.oai_settings.prompts));
          }
          if (Array.isArray(WIN.oai_settings.prompt_order)) {
            toSave.prompt_order = JSON.parse(JSON.stringify(WIN.oai_settings.prompt_order));
          }
        }
        if (!toSave.extensions || typeof toSave.extensions !== 'object') toSave.extensions = {};
        if (!toSave.extensions.baibaiToolkit || typeof toSave.extensions.baibaiToolkit !== 'object') {
          toSave.extensions.baibaiToolkit = {};
        }
        toSave.extensions.baibaiToolkit.presetPromptGroups = JSON.parse(JSON.stringify(finalGroupState));
        placePromptIdsAtGroupBottomInPromptOrder(toSave, targetGroup.id, finalGroupState, cleanPromptIds);

        // 同步写回内存中的 presets 映射表
        rawPreset.extensions = JSON.parse(JSON.stringify(toSave.extensions));
        if (Array.isArray(toSave.prompt_order)) {
          rawPreset.prompt_order = JSON.parse(JSON.stringify(toSave.prompt_order));
        }

        if (typeof pmApi?.savePreset === 'function') {
          await pmApi.savePreset(presetName, toSave, { skipUpdate: false });
          savedViaNative = true;
        }
      }
    } catch (err) {
      console.warn(`[NNPR] 原生 PresetManager.savePreset 写入 ${presetName} 分组异常，将回退到酒馆助手接口:`, err);
    }

    // 5) 辅助回退：同步写入 TavernHelper（兼容未暴露原生 savePreset 的环境）
    if (!savedViaNative) {
      try {
        if (typeof th.updatePresetWith === 'function') {
          await th.updatePresetWith(
            presetName,
            (preset) => {
              const ext = preset?.extensions && typeof preset.extensions === 'object'
                ? JSON.parse(JSON.stringify(preset.extensions))
                : {};
              if (!ext.baibaiToolkit || typeof ext.baibaiToolkit !== 'object') ext.baibaiToolkit = {};
              ext.baibaiToolkit.presetPromptGroups = JSON.parse(JSON.stringify(finalGroupState));
              return { ...preset, extensions: ext };
            },
            { render: 'immediate' }
          );
        }
      } catch (err) {
        console.error(`[NNPR] 写入柏宝箱分组到 ${presetName} 失败:`, err);
      }
    }

    // 6) 最后统一保存设置并触发原生 PromptManager + 柏宝箱 Vue 刷新
    if (isLoaded) {
      try {
        if (typeof ctx?.saveSettingsDebounced === 'function') ctx.saveSettingsDebounced();
        else if (typeof WIN.saveSettingsDebounced === 'function') WIN.saveSettingsDebounced();
      } catch {
        // ignore
      }
      triggerNativePresetUIRefresh(presetName, { emitPresetChanged: true });
      setTimeout(() => triggerNativePresetUIRefresh(presetName, { emitPresetChanged: true }), 120);
    }

    return resolvedGroupName || null;
  }

  // 整组带柏宝箱文件夹一起缝合到多个目标预设（保持原顺序、支持同名合并/新建与防重复、绝不动采样参数）
  function normalizeDedupText(raw) {
    return String(raw || '')
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{2,}/g, '\n')
      .trim();
  }

  function diceSimilarity(a, b) {
    if (a === b) return 1;
    if (a.length < 2 || b.length < 2) return 0;
    const bigrams = new Map();
    for (let i = 0; i < a.length - 1; i++) {
      const bg = a.slice(i, i + 2);
      bigrams.set(bg, (bigrams.get(bg) || 0) + 1);
    }
    let matches = 0;
    for (let i = 0; i < b.length - 1; i++) {
      const bg = b.slice(i, i + 2);
      const cnt = bigrams.get(bg) || 0;
      if (cnt > 0) {
        matches++;
        bigrams.set(bg, cnt - 1);
      }
    }
    return (2 * matches) / (a.length - 1 + (b.length - 1));
  }

  function hasDuplicateContentInList(list, rawContent) {
    const norm = normalizeDedupText(rawContent);
    if (!norm) return false;
    for (const p of list) {
      const pn = normalizeDedupText(p.content || '');
      if (!pn) continue;
      if (pn === norm) return true;
      if (norm.length >= 40 && pn.length >= 40 && diceSimilarity(norm, pn) >= 0.92) return true;
    }
    return false;
  }

  async function executeBaiBaiFolderStitch() {
    const grpId = state.bbStitchGroupId;
    if (!grpId || !state.currentPreset) return;
    const baibaiInfo = detectBaiBaiPresetGroups(state.currentPreset, state.prompts);
    const srcGroup = baibaiInfo.groups.find((g) => g.id === grpId);
    if (!srcGroup) {
      notify('未找到对应的柏宝箱分组', 'warning');
      return;
    }
    const members = state.prompts.filter((p) => srcGroup.promptIds.includes(getPromptId(p)));
    if (members.length === 0) {
      notify('这个文件夹里目前没有可缝合的条目', 'warning');
      return;
    }
    const targets = Array.from(state.bbStitchTargets).filter(Boolean);
    if (targets.length === 0) {
      notify('请先勾选至少 1 个目标预设', 'warning');
      return;
    }

    const folderMode = state.bbStitchFolderMode || 'merge_or_create';
    const dupMode = state.bbStitchDupMode || 'skip';
    const targetFolderName =
      folderMode === 'force_new'
        ? String(state.bbStitchNewFolderName || '').trim() || `${srcGroup.name} · 来自${state.currentPreset}`
        : String(srcGroup.name || '').trim() || '未命名分组';

    await preloadBaiBaiGroupsForPresets(targets);

    let okPresets = 0;
    let totalInserted = 0;
    let totalOverwritten = 0;
    let totalSkipped = 0;
    let totalSkippedContent = 0;
    const dedupByContent = state.bbStitchContentDedup !== false;

    for (const targetPreset of targets) {
      try {
        const grpSpec =
          folderMode === 'force_new'
            ? { mode: 'new', groupName: targetFolderName, createIfMissing: true, forceNew: true }
            : { mode: 'existing', groupName: targetFolderName, createIfMissing: true };

        const grpMemberIds =
          folderMode === 'force_new' ? new Set() : getGroupMemberIdSet(targetPreset, grpSpec);
        const assignedIds = [];

        await PR.updatePrompts(
          targetPreset,
          (list) => {
            let cur = list.slice();
            for (const entry of members) {
              const cleanName = String(entry.name || '').trim().toLowerCase();
              const existingIdx = cleanName
                ? cur.findIndex((p) => String(p.name || '').trim().toLowerCase() === cleanName)
                : -1;

              if (existingIdx >= 0) {
                if (dupMode === 'skip' || isProtectedPrompt(entry)) {
                  totalSkipped++;
                  continue;
                }
                if (dupMode === 'overwrite') {
                  const targetItem = cur[existingIdx];
                  targetItem.content = entry.content || '';
                  targetItem.enabled = Boolean(entry.enabled);
                  targetItem.role = getPromptRole(entry);
                  applyPromptPosition(targetItem, getPromptPositionInfo(entry));
                  const pid = getPromptId(targetItem);
                  assignedIds.push(pid);
                  grpMemberIds.add(pid);
                  totalOverwritten++;
                  continue;
                }
                // keep_copy: 改名保留副本
                const cloned = clonePromptForTarget(entry, cur, ' (副本)', false);
                const cid = getPromptId(cloned);
                if (grpMemberIds.size > 0) {
                  let lastIdx = -1;
                  for (let i = 0; i < cur.length; i++) {
                    if (grpMemberIds.has(getPromptId(cur[i]))) lastIdx = i;
                  }
                  if (lastIdx >= 0) cur.splice(lastIdx + 1, 0, cloned);
                  else cur.push(cloned);
                } else {
                  cur.push(cloned);
                }
                assignedIds.push(cid);
                grpMemberIds.add(cid);
                totalInserted++;
                continue;
              }

              // 同内容双重自动去重（默认开启）
              if (dedupByContent && hasDuplicateContentInList(cur, entry.content || '')) {
                totalSkippedContent++;
                continue;
              }
              // 目标预设中无同名条目：按分组底部或相对原位置插入
              const placed = insertPromptByRelativeOrder(cur, state.prompts, entry, true, grpMemberIds);
              cur = placed.list;
              if (placed.insertedId) {
                assignedIds.push(placed.insertedId);
                grpMemberIds.add(placed.insertedId);
                totalInserted++;
              }
            }
            return cur;
          },
          { deferRefresh: true }
        );

        if (assignedIds.length > 0) {
          await assignPromptsToBaiBaiGroup(targetPreset, assignedIds, grpSpec);
        } else if (targetPreset === PR.getLoadedName()) {
          triggerNativePresetUIRefresh(targetPreset);
        }
        okPresets++;
      } catch (err) {
        console.error(`[NNPR] 整组缝合到 ${targetPreset} 失败:`, err);
      }
    }

    state.bbStitchGroupId = '';
    state.bbStitchGroupName = '';
    state.bbStitchTargets.clear();
    const parts = [];
    if (totalInserted > 0) parts.push(`新增 ${totalInserted} 条`);
    if (totalOverwritten > 0) parts.push(`覆盖 ${totalOverwritten} 条`);
    if (totalSkipped > 0) parts.push(`跳过同名 ${totalSkipped} 条`);
    if (totalSkippedContent > 0) parts.push(`跳过同内容 ${totalSkippedContent} 条`);
    notify(
      `已将文件夹「${srcGroup.name}」整组缝合到 ${okPresets} 个预设（目标分组「${targetFolderName}」${
        parts.length ? ' · ' + parts.join('，') : ''
      }）`,
      okPresets > 0 ? 'success' : 'warning'
    );
    if (targets.includes(state.currentPreset)) {
      await refreshCurrentPreset(true);
    } else {
      renderModalContent(true);
    }
  }

  function resolveBaiBaiChoiceToSpec(choiceVal, newNameVal, targetPreset) {
    if (!choiceVal || choiceVal === '__none__') return { mode: 'none' };
    if (choiceVal === 'new') {
      const clean = String(newNameVal || '').trim();
      if (!clean) return { mode: 'none' };
      return { mode: 'new', groupName: clean, createIfMissing: true };
    }
    if (choiceVal.startsWith('grp:')) {
      const gId = choiceVal.slice(4);
      const cached = state.baibaiGroupsCache[targetPreset];
      const match = cached?.groups?.find((g) => g.id === gId);
      if (match) return { mode: 'existing', groupId: match.id, groupName: match.name, createIfMissing: true };
      return { mode: 'none' };
    }
    if (choiceVal.startsWith('name:')) {
      const gName = choiceVal.slice(5);
      const cached = state.baibaiGroupsCache[targetPreset];
      const match = cached?.groups?.find((g) => g.name === gName);
      if (match) return { mode: 'existing', groupId: match.id, groupName: match.name, createIfMissing: true };
      return { mode: 'new', groupName: gName, createIfMissing: true };
    }
    return { mode: 'none' };
  }

  function getGroupMemberIdSet(presetName, groupSpec) {
    const out = new Set();
    if (!presetName || !groupSpec || groupSpec.mode === 'none') return out;
    const cached = state.baibaiGroupsCache[presetName];
    if (!cached || !Array.isArray(cached.groups)) return out;
    const grp =
      (groupSpec.groupId && cached.groups.find((g) => g.id === groupSpec.groupId)) ||
      (groupSpec.groupName && cached.groups.find((g) => g.name.trim() === String(groupSpec.groupName).trim())) ||
      null;
    if (!grp) return out;
    for (const [pid, meta] of Object.entries(cached.prompts || {})) {
      if (meta && meta.groupId === grp.id) out.add(pid);
    }
    return out;
  }

  function triggerNativePresetUIRefresh(presetName, { emitPresetChanged = false } = {}) {
    try {
      const ctx = getSTContext();
      // 1) 温和刷新酒馆原生 PromptManager 列表
      const pm = WIN.promptManager || ctx?.promptManager || null;
      if (pm && typeof pm.render === 'function') {
        pm.render(false);
      }
      // 2) 仅在柏宝箱分组或排序落盘显式要求时才广播 OAI_PRESET_CHANGED_AFTER，避免普通开关触发外部插件跳回别的预设
      if (emitPresetChanged) {
        const evSrc = ctx?.eventSource || WIN.eventSource;
        const evTypes = ctx?.eventTypes || WIN.event_types || {};
        if (evSrc && typeof evSrc.emit === 'function') {
          const evName = evTypes.OAI_PRESET_CHANGED_AFTER || 'oai_preset_changed_after';
          evSrc.emit(evName, { presetName });
        }
      }
    } catch {
      // ignore
    }
  }

  // ===== 预设正则（TavernRegex）读写与缝合适配层 =====
  function getRegexId(rx) {
    return String(rx?.id ?? rx?.script_id ?? '');
  }

  function getRegexName(rx) {
    return String(rx?.script_name ?? rx?.scriptName ?? rx?.name ?? '未命名正则');
  }

  function isRegexEnabled(rx) {
    if (typeof rx?.enabled === 'boolean') return rx.enabled;
    if (typeof rx?.disabled === 'boolean') return !rx.disabled;
    return true;
  }

  function getRegexFind(rx) {
    return String(rx?.find_regex ?? rx?.findRegex ?? '');
  }

  function getRegexReplace(rx) {
    return String(rx?.replace_string ?? rx?.replaceString ?? '');
  }

  function getRegexSource(rx) {
    const s = rx?.source;
    if (s && typeof s === 'object') {
      return {
        user_input: Boolean(s.user_input),
        ai_output: Boolean(s.ai_output),
        slash_command: Boolean(s.slash_command),
        world_info: Boolean(s.world_info),
      };
    }
    const pl = Array.isArray(rx?.placement) ? rx.placement : [];
    return {
      user_input: pl.includes(1),
      ai_output: pl.includes(2) || pl.length === 0,
      slash_command: pl.includes(3),
      world_info: pl.includes(5),
    };
  }

  function getRegexDestination(rx) {
    const d = rx?.destination;
    if (d && typeof d === 'object') {
      return {
        display: Boolean(d.display),
        prompt: Boolean(d.prompt),
      };
    }
    return {
      display: Boolean(rx?.markdownOnly),
      prompt: Boolean(rx?.promptOnly),
    };
  }

  function genUniqueRegexId(existingList) {
    const used = new Set((existingList || []).map(getRegexId));
    const th = getTH();
    if (typeof th.uuidv4 === 'function') {
      let id = th.uuidv4();
      while (used.has(id)) id = th.uuidv4();
      return id;
    }
    let id = `nnrx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
    while (used.has(id)) {
      id = `nnrx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
    }
    return id;
  }

  function cloneRegexForTarget(rx, existingList, nameSuffix = '') {
    const cloned = JSON.parse(JSON.stringify(rx));
    const newId = genUniqueRegexId(existingList);
    cloned.id = newId;
    if ('script_id' in cloned) cloned.script_id = newId;
    if (nameSuffix) {
      const base = getRegexName(cloned);
      cloned.script_name = `${base}${nameSuffix}`;
      if ('scriptName' in cloned) cloned.scriptName = cloned.script_name;
    }
    return cloned;
  }

  const RX = {
    isSupported() {
      const th = getTH();
      return typeof th.getTavernRegexes === 'function';
    },

    async getRegexes(presetName) {
      const th = getTH();
      if (typeof th.getTavernRegexes !== 'function') return [];
      const isLoaded = presetName && presetName === PR.getLoadedName();
      try {
        let list = null;
        if (isLoaded) {
          try {
            list = await th.getTavernRegexes({ type: 'preset', name: 'in_use' });
          } catch {
            list = null;
          }
        }
        if (!Array.isArray(list)) {
          list = await th.getTavernRegexes({ type: 'preset', name: presetName });
        }
        return Array.isArray(list) ? list.map((x) => JSON.parse(JSON.stringify(x))) : [];
      } catch {
        return [];
      }
    },

    async updateRegexes(presetName, updater) {
      const th = getTH();
      const isLoaded = presetName && presetName === PR.getLoadedName();
      let finalList = null;
      const opt = { type: 'preset', name: presetName };

      if (typeof th.updateTavernRegexesWith === 'function') {
        const res = await th.updateTavernRegexesWith((list) => {
          const cur = Array.isArray(list) ? list.map((x) => JSON.parse(JSON.stringify(x))) : [];
          finalList = updater(cur);
          return finalList;
        }, opt);
        finalList = finalList || res || [];
      } else if (typeof th.getTavernRegexes === 'function' && typeof th.replaceTavernRegexes === 'function') {
        const cur = await RX.getRegexes(presetName);
        finalList = updater(cur);
        await th.replaceTavernRegexes(finalList, opt);
      } else {
        throw new Error('当前酒馆助手版本不支持修改预设正则（需 updateTavernRegexesWith / replaceTavernRegexes）');
      }

      if (isLoaded && Array.isArray(finalList)) {
        try {
          if (typeof th.replaceTavernRegexes === 'function') {
            await th.replaceTavernRegexes(finalList, { type: 'preset', name: 'in_use' });
          } else if (typeof th.updateTavernRegexesWith === 'function') {
            await th.updateTavernRegexesWith(() => finalList, { type: 'preset', name: 'in_use' });
          }
        } catch {
          // ignore
        }
      }
      return finalList;
    },

    async appendToGlobal(regexListToAdd) {
      const th = getTH();
      const opt = { type: 'global' };
      if (typeof th.updateTavernRegexesWith === 'function') {
        await th.updateTavernRegexesWith((list) => {
          const copy = Array.isArray(list) ? list.map((x) => JSON.parse(JSON.stringify(x))) : [];
          for (const rx of regexListToAdd) {
            copy.push(cloneRegexForTarget(rx, copy, ''));
          }
          return copy;
        }, opt);
        return true;
      }
      if (typeof th.getTavernRegexes === 'function' && typeof th.replaceTavernRegexes === 'function') {
        const cur = await th.getTavernRegexes(opt);
        const copy = Array.isArray(cur) ? cur.map((x) => JSON.parse(JSON.stringify(x))) : [];
        for (const rx of regexListToAdd) {
          copy.push(cloneRegexForTarget(rx, copy, ''));
        }
        await th.replaceTavernRegexes(copy, opt);
        return true;
      }
      throw new Error('当前酒馆助手版本不支持写入全局正则');
    },
  };

  // ===== 📖 世界书 ↔ 🧵 预设 双向互通适配层（0 Token 本地读写，绝不改动采样参数） =====
  function getWbEntryId(entry, idx = 0) {
    if (entry && entry.uid !== undefined && entry.uid !== null) return String(entry.uid);
    if (entry && entry.id !== undefined && entry.id !== null) return String(entry.id);
    return `wb_idx_${idx}`;
  }

  function getWbEntryName(entry, idx = 0) {
    const n = String(entry?.name ?? entry?.comment ?? '').trim();
    return n || `未命名条目 #${idx + 1}`;
  }

  function getWbEntryContent(entry) {
    return String(entry?.content ?? '');
  }

  function isWbEntryEnabled(entry) {
    if (typeof entry?.enabled === 'boolean') return entry.enabled;
    if (typeof entry?.disable === 'boolean') return !entry.disable;
    return true;
  }

  function isWbEntryConstant(entry) {
    if (entry?.strategy && typeof entry.strategy === 'object') {
      return entry.strategy.type === 'constant';
    }
    return Boolean(entry?.constant);
  }

  function parseFiniteOrDefault(val, fallback) {
    if (val === null || val === undefined || val === '') return fallback;
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function getWbEntryPosInfo(entry) {
    const pos = entry?.position;
    if (pos && typeof pos === 'object') {
      const pType = String(pos.type || 'before_character_definition');
      const role = ['system', 'user', 'assistant'].includes(pos.role) ? pos.role : 'system';
      const depth = parseFiniteOrDefault(pos.depth, 4);
      const order = parseFiniteOrDefault(pos.order, 100);
      return { type: pType, isAtDepth: pType === 'at_depth', role, depth, order };
    }
    const numPos = pos === null || pos === undefined || pos === '' ? NaN : Number(pos);
    const isAtDepth = numPos === 4;
    const roleMap = { 0: 'system', 1: 'user', 2: 'assistant' };
    const role = roleMap[Number(entry?.role)] || 'system';
    const depth = parseFiniteOrDefault(entry?.depth, 4);
    const order = parseFiniteOrDefault(entry?.order, 100);
    return { type: isAtDepth ? 'at_depth' : 'before_character_definition', isAtDepth, role, depth, order };
  }

  function getWbPosBadgeText(entry) {
    const info = getWbEntryPosInfo(entry);
    if (info.isAtDepth) return `@D${info.depth}·#${info.order}`;
    const map = {
      before_character_definition: '角色前',
      after_character_definition: '角色后',
      before_example_messages: '示例前',
      after_example_messages: '示例后',
      before_author_note: '注释前',
      after_author_note: '注释后',
    };
    return map[info.type] || '相对';
  }

  const WB = {
    isSupported() {
      const th = getTH();
      return typeof th.getWorldbookNames === 'function' && typeof th.getWorldbook === 'function';
    },

    getAllNames() {
      const th = getTH();
      if (typeof th.getWorldbookNames !== 'function') return [];
      try {
        const names = th.getWorldbookNames();
        return Array.isArray(names) ? names.slice().sort((a, b) => a.localeCompare(b, 'zh-CN')) : [];
      } catch {
        return [];
      }
    },

    getActiveNames() {
      const th = getTH();
      const set = new Set();
      try {
        if (typeof th.getGlobalWorldbookNames === 'function') {
          const g = th.getGlobalWorldbookNames();
          if (Array.isArray(g)) g.forEach((n) => n && set.add(String(n)));
        }
      } catch { /* ignore */ }
      try {
        if (typeof th.getChatWorldbookName === 'function') {
          const c = th.getChatWorldbookName('current');
          if (c) set.add(String(c));
        }
      } catch { /* ignore */ }
      try {
        if (typeof th.getCharWorldbookNames === 'function') {
          const ch = th.getCharWorldbookNames('current');
          if (ch?.primary) set.add(String(ch.primary));
          if (Array.isArray(ch?.additional)) ch.additional.forEach((n) => n && set.add(String(n)));
        }
      } catch { /* ignore */ }
      return set;
    },

    async getEntries(bookName) {
      const th = getTH();
      if (!bookName || typeof th.getWorldbook !== 'function') return [];
      const list = await th.getWorldbook(bookName);
      return Array.isArray(list) ? list.map((x) => JSON.parse(JSON.stringify(x))) : [];
    },

    async createBookWithEntries(bookName, entries) {
      const th = getTH();
      if (typeof th.createWorldbook !== 'function') {
        throw new Error('当前酒馆助手版本不支持 createWorldbook，请升级或改用「追加到已有世界书」');
      }
      const ok = await th.createWorldbook(bookName, entries);
      if (ok === false) throw new Error(`创建世界书「${bookName}」失败（可能已存在同名世界书）`);
      // 部分旧版本 createWorldbook 只建空书，补写条目兜底
      try {
        const check = await WB.getEntries(bookName);
        if (check.length === 0 && entries.length > 0) {
          if (typeof th.createWorldbookEntries === 'function') {
            await th.createWorldbookEntries(bookName, entries);
          } else if (typeof th.replaceWorldbook === 'function') {
            await th.replaceWorldbook(bookName, entries);
          }
        }
      } catch { /* ignore */ }
      return true;
    },

    async appendEntries(bookName, newEntries, dupMode = 'skip') {
      const th = getTH();
      let inserted = 0;
      let overwritten = 0;
      let skipped = 0;

      const mergeList = (existingList) => {
        const cur = Array.isArray(existingList) ? existingList.map((x) => JSON.parse(JSON.stringify(x))) : [];
        const preExistMap = new Map();
        cur.forEach((e, i) => {
          const cn = getWbEntryName(e, i).trim().toLowerCase();
          if (cn && !preExistMap.has(cn)) preExistMap.set(cn, i);
        });
        let maxUid = cur.reduce((m, e) => Math.max(m, Number.isFinite(Number(e?.uid)) ? Number(e.uid) : -1), -1);
        for (const item of newEntries) {
          const cleanName = String(item.name || '').trim().toLowerCase();
          const existIdx = cleanName && preExistMap.has(cleanName) ? preExistMap.get(cleanName) : -1;
          if (existIdx >= 0) {
            if (dupMode === 'skip') {
              skipped++;
              continue;
            }
            if (dupMode === 'overwrite') {
              cur[existIdx].content = item.content || '';
              cur[existIdx].enabled = Boolean(item.enabled);
              if (item.position) cur[existIdx].position = JSON.parse(JSON.stringify(item.position));
              if (item.strategy) cur[existIdx].strategy = JSON.parse(JSON.stringify(item.strategy));
              overwritten++;
              continue;
            }
            // keep_copy
            maxUid++;
            cur.push({ ...JSON.parse(JSON.stringify(item)), uid: maxUid, name: `${item.name} (副本)` });
            inserted++;
            continue;
          }
          maxUid++;
          cur.push({ ...JSON.parse(JSON.stringify(item)), uid: maxUid });
          inserted++;
        }
        return cur;
      };

      if (typeof th.updateWorldbookWith === 'function') {
        await th.updateWorldbookWith(bookName, (list) => mergeList(list));
      } else if (typeof th.replaceWorldbook === 'function') {
        const cur = await WB.getEntries(bookName);
        const next = mergeList(cur);
        const ok = await th.replaceWorldbook(bookName, next);
        if (ok === false) throw new Error('写入世界书失败');
      } else if (typeof th.createWorldbookEntries === 'function') {
        const cur = await WB.getEntries(bookName);
        const preNames = new Set(cur.map((e, i) => getWbEntryName(e, i).trim().toLowerCase()).filter(Boolean));
        let maxUid = cur.reduce((m, e) => Math.max(m, Number.isFinite(Number(e?.uid)) ? Number(e.uid) : -1), -1);
        const toCreate = [];
        for (const item of newEntries) {
          const cn = String(item.name || '').trim().toLowerCase();
          if (cn && preNames.has(cn)) {
            if (dupMode === 'skip') { skipped++; continue; }
            maxUid++;
            toCreate.push({ ...JSON.parse(JSON.stringify(item)), uid: maxUid, name: dupMode === 'keep_copy' ? `${item.name} (副本)` : item.name });
            inserted++;
          } else {
            maxUid++;
            toCreate.push({ ...JSON.parse(JSON.stringify(item)), uid: maxUid });
            inserted++;
          }
        }
        if (toCreate.length > 0) await th.createWorldbookEntries(bookName, toCreate);
      } else {
        throw new Error('当前酒馆助手版本不支持写入世界书条目');
      }
      return { inserted, overwritten, skipped };
    },
  };

  function initCrossWbTab() {
    state.wbAllNames = WB.getAllNames();
    state.wbActiveSet = WB.getActiveNames();
    if (state.wbDstPresets.size === 0) {
      const defTarget =
        (state.loadedPresetName && state.allNames.includes(state.loadedPresetName) ? state.loadedPresetName : '') ||
        state.crossRefPreset ||
        state.allNames[0] ||
        '';
      if (defTarget) {
        state.wbDstPresets.add(defTarget);
        loadBaiBaiGroupsForPreset(defTarget, false).then(() => {
          if (state.isOpen && state.view === 'cross' && state.crossTab === 'wb') renderModalContent(true);
        });
      }
    }
    if (!state.wbP2wPresetName || !state.allNames.includes(state.wbP2wPresetName)) {
      const defSrc =
        (state.loadedPresetName && state.allNames.includes(state.loadedPresetName) ? state.loadedPresetName : '') ||
        state.crossRefPreset ||
        state.allNames[0] ||
        '';
      if (defSrc) {
        loadCrossP2wSourcePrompts(defSrc);
      }
    }
  }

  async function loadCrossWbSourceEntries(bookName) {
    if (!bookName) {
      state.wbSrcBookName = '';
      state.wbSrcEntries = [];
      state.wbSrcSelectedIds.clear();
      renderModalContent(true);
      return;
    }
    state.wbSrcBookName = bookName;
    state.wbSrcLoading = true;
    state.wbSrcEntries = [];
    state.wbSrcSelectedIds.clear();
    state.wbSrcEntrySearch = '';
    renderModalContent(true);
    try {
      const list = await WB.getEntries(bookName);
      if (state.wbSrcBookName !== bookName) return; // 丢弃过期异步请求
      state.wbSrcEntries = list;
      // 默认勾选已开启且有正文的条目，方便一键直出
      list.forEach((e, idx) => {
        if (isWbEntryEnabled(e) && getWbEntryContent(e).trim()) {
          state.wbSrcSelectedIds.add(getWbEntryId(e, idx));
        }
      });
    } catch (err) {
      if (state.wbSrcBookName !== bookName) return;
      notify(`读取世界书「${bookName}」失败：${err.message}`, 'error');
    } finally {
      if (state.wbSrcBookName === bookName) {
        state.wbSrcLoading = false;
        renderModalContent(true);
      }
    }
  }

  async function loadCrossP2wSourcePrompts(presetName) {
    if (!presetName) {
      state.wbP2wPresetName = '';
      state.wbP2wPrompts = [];
      state.wbP2wSelectedIds.clear();
      renderModalContent(true);
      return;
    }
    state.wbP2wPresetName = presetName;
    state.wbP2wLoading = true;
    state.wbP2wPrompts = [];
    state.wbP2wSelectedIds.clear();
    state.wbP2wEntrySearch = '';
    state.wbP2wNewBookName = `${presetName} · 世界书`;
    renderModalContent(true);
    try {
      const list = await PR.getPrompts(presetName);
      if (state.wbP2wPresetName !== presetName) return; // 丢弃过期异步请求
      const valid = list.filter((p) => !isPlaceholderPrompt(p));
      state.wbP2wPrompts = valid;
      valid.forEach((p) => {
        if (p.enabled && String(p.content || '').trim()) {
          state.wbP2wSelectedIds.add(getPromptId(p));
        }
      });
    } catch (err) {
      if (state.wbP2wPresetName !== presetName) return;
      notify(`读取预设「${presetName}」失败：${err.message}`, 'error');
    } finally {
      if (state.wbP2wPresetName === presetName) {
        state.wbP2wLoading = false;
        renderModalContent(true);
      }
    }
  }

  async function executeWbToPresetStitch() {
    if (state.wbW2pBusy) return;
    const bookName = state.wbSrcBookName;
    if (!bookName) {
      notify('请先选择一本来源世界书', 'warning');
      return;
    }
    const chosen = state.wbSrcEntries
      .map((e, idx) => ({ entry: e, idx, id: getWbEntryId(e, idx) }))
      .filter((x) => state.wbSrcSelectedIds.has(x.id));
    if (chosen.length === 0) {
      notify('请至少勾选 1 条世界书条目', 'warning');
      return;
    }
    const targets = Array.from(state.wbDstPresets).filter((n) => state.allNames.includes(n));
    if (targets.length === 0) {
      notify('请至少勾选 1 个目标预设', 'warning');
      return;
    }
    if (state.wbW2pBaiBaiChoice === 'new' && !state.wbW2pBaiBaiNewName.trim()) {
      notify('请填写要新建的柏宝箱分组文件夹名称', 'warning');
      return;
    }

    state.wbW2pBusy = true;
    renderModalContent(true);
    try {
      await preloadBaiBaiGroupsForPresets(targets);
      let okPresets = 0;
      let totalInserted = 0;
      let totalOverwritten = 0;
      let totalSkipped = 0;
      let groupedName = '';

      for (const targetPreset of targets) {
        let grpSpec = { mode: 'none' };
        if (state.wbW2pBaiBaiChoice === '__auto_wb__') {
          const autoName = `📖 ${bookName}`;
          const dstCache = state.baibaiGroupsCache[targetPreset];
          const match = dstCache?.groups?.find((g) => g.name.trim() === autoName);
          grpSpec = match
            ? { mode: 'existing', groupId: match.id, groupName: match.name, createIfMissing: true }
            : { mode: 'new', groupName: autoName, createIfMissing: true };
        } else {
          grpSpec = resolveBaiBaiChoiceToSpec(state.wbW2pBaiBaiChoice, state.wbW2pBaiBaiNewName, targetPreset);
        }

        const grpMemberIds = getGroupMemberIdSet(targetPreset, grpSpec);
        const assignedIds = [];

        await PR.updatePrompts(
          targetPreset,
          (list) => {
            const cur = list.slice();
            const preExistNameMap = new Map();
            cur.forEach((p) => {
              const cn = String(p.name || '').trim().toLowerCase();
              if (cn && !preExistNameMap.has(cn)) preExistNameMap.set(cn, getPromptId(p));
            });
            for (const { entry, idx } of chosen) {
              const eName = getWbEntryName(entry, idx);
              const eContent = getWbEntryContent(entry);
              const eEnabled =
                state.wbW2pEnableMode === 'all_on'
                  ? true
                  : state.wbW2pEnableMode === 'all_off'
                  ? false
                  : isWbEntryEnabled(entry);
              const wbPos = getWbEntryPosInfo(entry);
              const promptRole = wbPos.isAtDepth ? wbPos.role : 'system';
              let promptPos = { type: 'relative' };
              const safeOrder = Number.isFinite(wbPos.order) ? wbPos.order : 100;
              if (wbPos.isAtDepth) {
                promptPos = { type: 'in_chat', depth: wbPos.depth, order: safeOrder };
              } else if (state.wbW2pPosMode === 'at_depth_4') {
                promptPos = { type: 'in_chat', depth: 4, order: safeOrder };
              } else if (state.wbW2pPosMode === 'at_depth_1') {
                promptPos = { type: 'in_chat', depth: 1, order: safeOrder };
              }

              const cleanLower = eName.trim().toLowerCase();
              const matchedPid = cleanLower && preExistNameMap.has(cleanLower) ? preExistNameMap.get(cleanLower) : '';
              const existingIdx = matchedPid ? cur.findIndex((p) => getPromptId(p) === matchedPid) : -1;

              if (existingIdx >= 0) {
                if (state.wbW2pDupMode === 'skip' || isProtectedPrompt(cur[existingIdx])) {
                  totalSkipped++;
                  continue;
                }
                if (state.wbW2pDupMode === 'overwrite') {
                  const tItem = cur[existingIdx];
                  tItem.content = eContent;
                  tItem.enabled = eEnabled;
                  tItem.role = promptRole;
                  applyPromptPosition(tItem, promptPos);
                  const pid = getPromptId(tItem);
                  assignedIds.push(pid);
                  grpMemberIds.add(pid);
                  totalOverwritten++;
                  continue;
                }
              }

              const newId = genUniquePromptId(cur);
              const finalName = existingIdx >= 0 && state.wbW2pDupMode === 'keep_copy' ? `${eName} (副本)` : eName;
              const newItem = {
                id: newId,
                identifier: newId,
                name: finalName,
                enabled: eEnabled,
                role: promptRole,
                content: eContent,
              };
              applyPromptPosition(newItem, promptPos);

              if (grpMemberIds.size > 0) {
                let lastIdx = -1;
                for (let i = 0; i < cur.length; i++) {
                  if (grpMemberIds.has(getPromptId(cur[i]))) lastIdx = i;
                }
                if (lastIdx >= 0) cur.splice(lastIdx + 1, 0, newItem);
                else cur.push(newItem);
              } else {
                cur.push(newItem);
              }
              assignedIds.push(newId);
              grpMemberIds.add(newId);
              totalInserted++;
            }
            return cur;
          },
          { deferRefresh: grpSpec.mode !== 'none' }
        );

        if (assignedIds.length > 0 && grpSpec.mode !== 'none') {
          const gName = await assignPromptsToBaiBaiGroup(targetPreset, assignedIds, grpSpec);
          if (gName) groupedName = gName;
        } else if (targetPreset === PR.getLoadedName()) {
          triggerNativePresetUIRefresh(targetPreset);
        }
        okPresets++;
      }

      const parts = [];
      if (totalInserted > 0) parts.push(`新增 ${totalInserted} 条`);
      if (totalOverwritten > 0) parts.push(`覆盖 ${totalOverwritten} 条`);
      if (totalSkipped > 0) parts.push(`跳过 ${totalSkipped} 条同名`);
      notify(
        `已从世界书「${bookName}」缝合到 ${okPresets} 个预设（${parts.join('，') || '无变更'}${
          groupedName ? ` · 柏宝箱分组「${groupedName}」` : ''
        }）`,
        okPresets > 0 ? 'success' : 'warning'
      );
      if (targets.includes(state.currentPreset)) {
        await refreshCurrentPreset(true);
      }
    } catch (err) {
      notify(`世界书缝合到预设失败：${err.message}`, 'error');
    } finally {
      state.wbW2pBusy = false;
      renderModalContent(true);
    }
  }

  async function executePresetToWbConvert() {
    if (state.wbP2wBusy) return;
    const srcPreset = state.wbP2wPresetName;
    if (!srcPreset) {
      notify('请先选择来源预设', 'warning');
      return;
    }
    const chosen = state.wbP2wPrompts.filter((p) => state.wbP2wSelectedIds.has(getPromptId(p)));
    if (chosen.length === 0) {
      notify('请至少勾选 1 条预设条目', 'warning');
      return;
    }

    const isNewBook = state.wbP2wTargetMode === 'new';
    const targetBook = isNewBook ? state.wbP2wNewBookName.trim() : state.wbP2wDstBookName;
    if (!targetBook) {
      notify(isNewBook ? '请填写要新建的世界书名称' : '请选择要追加的目标世界书', 'warning');
      return;
    }
    if (isNewBook && state.wbAllNames.includes(targetBook)) {
      notify(`世界书「${targetBook}」已存在，请换个书名或切到「追加到已有世界书」`, 'warning');
      return;
    }

    const wbEntries = chosen.map((p, idx) => {
      const cleanName = String(p.name || getPromptId(p) || `条目 ${idx + 1}`).trim();
      const pos = getPromptPositionInfo(p);
      const role = getPromptRole(p);
      let wbPosObj;
      if (pos.type === 'in_chat') {
        wbPosObj = { type: 'at_depth', role, depth: pos.depth, order: pos.order };
      } else if (state.wbP2wRelPos === 'at_depth_4') {
        wbPosObj = { type: 'at_depth', role, depth: 4, order: 100 + idx };
      } else {
        wbPosObj = {
          type: state.wbP2wRelPos || 'before_character_definition',
          role: 'system',
          depth: 4,
          order: 100 + idx,
        };
      }
      const isSelective = state.wbP2wTriggerMode === 'selective';
      return {
        uid: idx,
        name: cleanName,
        enabled: state.wbP2wEnableMode === 'all_on' ? true : Boolean(p.enabled),
        strategy: {
          type: isSelective ? 'selective' : 'constant',
          keys: isSelective ? [cleanName] : [],
          keys_secondary: { logic: 'and_any', keys: [] },
          scan_depth: 'same_as_global',
        },
        position: wbPosObj,
        content: String(p.content || ''),
        probability: 100,
        recursion: {
          prevent_incoming: false,
          prevent_outgoing: false,
          delay_until: null,
        },
        effect: {
          sticky: null,
          cooldown: null,
          delay: null,
        },
      };
    });

    state.wbP2wBusy = true;
    renderModalContent(true);
    try {
      if (isNewBook) {
        await WB.createBookWithEntries(targetBook, wbEntries);
        state.wbAllNames = WB.getAllNames();
        notify(`已新建世界书「${targetBook}」并写入 ${wbEntries.length} 条预设条目！`, 'success');
      } else {
        const res = await WB.appendEntries(targetBook, wbEntries, state.wbP2wDupMode);
        const parts = [];
        if (res.inserted > 0) parts.push(`新增 ${res.inserted} 条`);
        if (res.overwritten > 0) parts.push(`覆盖 ${res.overwritten} 条`);
        if (res.skipped > 0) parts.push(`跳过 ${res.skipped} 条同名`);
        notify(`已将预设条目写入世界书「${targetBook}」（${parts.join('，') || '无变更'}）`, 'success');
      }
    } catch (err) {
      notify(`预设转世界书失败：${err.message}`, 'error');
    } finally {
      state.wbP2wBusy = false;
      renderModalContent(true);
    }
  }


  // ===== 独立隔离的 AI 副 API 本地存储（与主配置完全分离，默认绝不导出） =====
  function createDefaultAiApiStore() {
    return {
      apiMode: 'main', // 'main' | 'custom'
      streamEnabled: true,
      autoRetryCount: 2,
      activeCustomApiId: '',
      customApis: [], // [{ id, name, baseUrl, apiKey, model, temperature, maxTokens }]
    };
  }

  function loadAiApiStore() {
    const def = createDefaultAiApiStore();
    try {
      const raw = WIN.localStorage.getItem(AI_API_STORE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return def;
      return {
        apiMode: parsed.apiMode === 'custom' ? 'custom' : 'main',
        streamEnabled: parsed.streamEnabled !== false,
        autoRetryCount: Math.max(0, Math.min(2, Number(parsed.autoRetryCount ?? 2) || 0)),
        activeCustomApiId: typeof parsed.activeCustomApiId === 'string' ? parsed.activeCustomApiId : '',
        deletedIds: parsed.deletedIds && typeof parsed.deletedIds === 'object' ? { ...parsed.deletedIds } : {},
        customApis: Array.isArray(parsed.customApis)
          ? parsed.customApis
              .filter((x) => x && typeof x === 'object')
              .map((x) => ({
                id: String(x.id || `api_${Date.now()}`),
                name: String(x.name || x.model || '未命名副 API'),
                baseUrl: String(x.baseUrl || ''),
                apiKey: String(x.apiKey || ''),
                model: String(x.model || ''),
                temperature: x.temperature !== undefined ? String(x.temperature) : '0.7',
                maxTokens: x.maxTokens !== undefined ? String(x.maxTokens) : '4096',
                updatedAt: Number(x.updatedAt || Date.now()),
              }))
          : [],
      };
    } catch {
      return def;
    }
  }

  let aiApiStore = loadAiApiStore();

  function loadAiHistoryStore() {
    try {
      const raw = WIN.localStorage.getItem(AI_HISTORY_STORE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, MAX_AI_HISTORY_RECORDS) : [];
    } catch {
      return [];
    }
  }

  function saveAiHistoryStore(list) {
    try {
      const trimmed = (Array.isArray(list) ? list : []).slice(0, MAX_AI_HISTORY_RECORDS);
      aiHistoryStore = trimmed;
      WIN.localStorage.setItem(AI_HISTORY_STORE_KEY, JSON.stringify(trimmed));
    } catch (err) {
      console.warn('[NNPR] 保存 AI 历史修改记录失败:', err);
    }
  }

  function pushAiHistoryRecord(record) {
    const entry = {
      id: `hist_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      time: Date.now(),
      ...record,
    };
    saveAiHistoryStore([entry, ...aiHistoryStore]);
    return entry;
  }

  function formatHistoryTime(ts) {
    try {
      const d = new Date(ts);
      const pad = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } catch {
      return '';
    }
  }

  let aiHistoryStore = loadAiHistoryStore();

  async function loadAiRefPresetPrompts(presetName) {
    if (!presetName || presetName === state.currentPreset) {
      state.aiRefPreset = '';
      state.aiRefPrompts = [];
      state.aiRefSelectedIds = new Set();
      state.aiRefLoading = false;
      renderModalContent(true);
      return;
    }
    state.aiRefPreset = presetName;
    state.aiRefLoading = true;
    state.aiRefSelectedIds = new Set();
    renderModalContent(true);
    try {
      const list = await PR.getPrompts(presetName);
      state.aiRefPrompts = Array.isArray(list) ? list : [];
    } catch (err) {
      state.aiRefPrompts = [];
      notify(`读取参考预设「${presetName}」失败：${err.message}`, 'error');
    } finally {
      state.aiRefLoading = false;
      renderModalContent(true);
    }
  }

  function saveAiApiStore(syncShared = true) {
    try {
      WIN.localStorage.setItem(AI_API_STORE_KEY, JSON.stringify(aiApiStore));
      if (syncShared) pushApisToShared(true);
    } catch {
      notify('AI API 配置保存失败：浏览器存储空间不足', 'error');
    }
  }

  // ===== 宁宁全家桶共享中枢（v1.0 统一协议） =====
  const SUITE_PLUGIN_ID = 'nnpreset';
  const SHARED_APIS_KEY = 'ning_shared_apis_v1';
  const SHARED_APPEARANCE_KEY = 'ning_shared_appearance_v1';
  const SHARED_BANNED_KEY = 'ning_shared_banned_v1';
  const SHARED_FAB_SLOTS_KEY = 'ning_shared_fab_slots_v1';
  const SHARED_UFO_KEY = 'ning_shared_ufo_v1';
  const SHARED_UFO_FAB_ID = 'ning-shared-ufo-fab';
  const SHARED_UFO_PANEL_ID = 'ning-shared-ufo-panel';
  const SHARED_UFO_MINI_ID = 'ning-shared-ufo-mini';
  const SHARED_UFO_CLICK_MODES = ['menu', 'mini', 'quick'];
  const SHARED_UFO_FAB_STYLES = ['strip', 'ufo'];
  const UFO_STYLE_ID = 'nnpr-ufo-style';
  const UFO_OWNER_ID = 'nnpr';
  const SHARED_UFO_DEFAULT = {
    enabled: false,
    hideSingleFabs: true,
    showHeaderUfoBtn: true,
    fabStyle: 'ufo', // 'strip' | 'ufo'
    clickMode: 'menu', // 'menu' | 'mini' | 'quick'
    quickTarget: 'nnwb', // 'nnwb' | 'nnpr' | 'nnps' | 'nnch' | 'nnus' | 'nnbx'
    side: 'right',
    top: 220,
    size: 46,
    idleOpacity: 38,
    tuckDepth: 50,
    updatedAt: 0,
  };

  function normalizeSuitePluginId(id) {
    if (id === 'nnpreset' || id === 'nnpr') return 'nnpr';
    if (id === 'nnpersona' || id === 'nnps') return 'nnps';
    if (id === 'nnchat' || id === 'nnch') return 'nnch';
    if (id === 'nnuser' || id === 'nnus') return 'nnus';
    if (id === 'nnbox' || id === 'nnbx') return 'nnbx';
    return 'nnwb';
  }

  function getSharedUfoConfig() {
    const raw = readSharedJson(SHARED_UFO_KEY);
    const merged = { ...SHARED_UFO_DEFAULT, ...(raw && typeof raw === 'object' ? raw : {}) };
    merged.clickMode = SHARED_UFO_CLICK_MODES.includes(merged.clickMode) ? merged.clickMode : 'menu';
    merged.fabStyle = SHARED_UFO_FAB_STYLES.includes(merged.fabStyle) ? merged.fabStyle : 'ufo';
    merged.quickTarget = normalizeSuitePluginId(merged.quickTarget);
    return merged;
  }

  function saveSharedUfoConfig(patch) {
    const next = { ...getSharedUfoConfig(), ...(patch || {}), updatedAt: Date.now() };
    next.clickMode = SHARED_UFO_CLICK_MODES.includes(next.clickMode) ? next.clickMode : 'menu';
    next.fabStyle = SHARED_UFO_FAB_STYLES.includes(next.fabStyle) ? next.fabStyle : 'ufo';
    next.quickTarget = normalizeSuitePluginId(next.quickTarget);
    writeSharedJson(SHARED_UFO_KEY, next);
    broadcastSuiteSync('ufo');
    return next;
  }

  function openSuitePluginById(rawId) {
    const id = normalizeSuitePluginId(rawId);
    try {
      if (id === 'nnwb' && typeof WIN.__NNWB_OPEN__ === 'function') { WIN.__NNWB_OPEN__(); return true; }
      if (id === 'nnpr' && typeof WIN.__NNPR_OPEN__ === 'function') { WIN.__NNPR_OPEN__(); return true; }
      if (id === 'nnps' && typeof WIN.__NNPS_OPEN__ === 'function') { WIN.__NNPS_OPEN__(); return true; }
      if (id === 'nnch') {
        if (typeof WIN.__NNCH_BRIDGE__?.open === 'function') { WIN.__NNCH_BRIDGE__.open(); return true; }
        if (typeof WIN.__NNCH_OPEN__ === 'function') { WIN.__NNCH_OPEN__(); return true; }
      }
      if (id === 'nnus') {
        if (typeof WIN.__NNUS_OPEN__ === 'function') { WIN.__NNUS_OPEN__(); return true; }
        if (typeof WIN.__NNUS_BRIDGE__?.open === 'function') { WIN.__NNUS_BRIDGE__.open(); return true; }
      }
      if (id === 'nnbx') {
        if (typeof WIN.__NNBX_OPEN__ === 'function') { WIN.__NNBX_OPEN__(); return true; }
        if (typeof WIN.__NNBX_BRIDGE__?.open === 'function') { WIN.__NNBX_BRIDGE__.open(); return true; }
      }
    } catch { /* ignore */ }
    notify('未检测到对应宁宁插件已加载', 'warning');
    return false;
  }

  function getSuite6PluginsList() {
    return [
      ['nnwb', '📚 世界书', typeof WIN.__NNWB_OPEN__ === 'function'],
      ['nnpr', '🧩 预设', typeof WIN.__NNPR_OPEN__ === 'function'],
      ['nnps', '✨ 人设工坊', typeof WIN.__NNPS_OPEN__ === 'function'],
      ['nnch', '💬 聊天管家', typeof WIN.__NNCH_BRIDGE__?.open === 'function' || typeof WIN.__NNCH_OPEN__ === 'function'],
      ['nnus', '🪪 自设管家', typeof WIN.__NNUS_OPEN__ === 'function' || typeof WIN.__NNUS_BRIDGE__?.open === 'function'],
      ['nnbx', '💭 摸鱼小窗', typeof WIN.__NNBX_OPEN__ === 'function' || typeof WIN.__NNBX_BRIDGE__?.open === 'function'],
    ];
  }

  function ensureUfoIsolatedStyle() {
    if (DOC.getElementById(UFO_STYLE_ID)) return;
    const st = DOC.createElement('style');
    st.id = UFO_STYLE_ID;
    st.textContent = `
      #${SHARED_UFO_FAB_ID}[data-owner="${UFO_OWNER_ID}"] {
        position: fixed;
        z-index: 2147482998;
        box-sizing: border-box;
        touch-action: none;
        user-select: none;
        -webkit-user-select: none;
      }
      #${SHARED_UFO_FAB_ID}[data-owner="${UFO_OWNER_ID}"]::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 36px;
        height: 70px;
        transform: translate(-50%, -50%);
        background: transparent;
        pointer-events: auto;
      }
      #${SHARED_UFO_FAB_ID}[data-owner="${UFO_OWNER_ID}"].nnpr-ufo-strip-idle {
        width: 7px !important;
        height: 48px !important;
        min-width: 7px !important;
        padding: 0 !important;
        font-size: 0 !important;
        border-radius: 6px !important;
        transform: translateX(0) !important;
        opacity: 0.62 !important;
        background: linear-gradient(180deg, rgba(130,170,255,0.88), rgba(190,140,255,0.88)) !important;
        border: 1px solid rgba(255,255,255,0.45) !important;
        box-shadow: 0 2px 10px rgba(80,120,255,0.35) !important;
      }
    `;
    (DOC.head || DOC.documentElement || DOC.body).appendChild(st);
  }

  // ===== 🎬 全家桶一键场景切换卡（ning_shared_scenes_v1）+ 📦 合体安全大备份（ning-suite-bundle-v2） =====
  const SHARED_SCENES_KEY = 'ning_shared_scenes_v1';
  const SHARED_SNIPPETS_KEY = 'ning_shared_snippets_v1';
  const SUITE_BUNDLE_KEYS = [
    'nnwb_manager_store_v2',
    'nnpr_manager_store_v1',
    'nnps_studio_store_v1',
    'nnch_manager_store_v1',
    'nnus_manager_store_v1',
    'nnbx_chatbox_store_v1',
    'nnps_bubble_sessions_v1',
    'nnpr_xiantuan_sessions_v1',
    'ning_shared_appearance_v1',
    'ning_shared_banned_v1',
    'ning_shared_ufo_v1',
    'ning_shared_scenes_v1',
    'ning_shared_snippets_v1',
  ];

  const DEFAULT_SHARED_SNIPPETS = [
    { id: 'sn_rule', label: '规则块', text: '<rule>\n$|\n</rule>' },
    { id: 'sn_cot', label: '思维链', text: '<thinking>\n$|\n</thinking>' },
    { id: 'sn_sysnote', label: '系统注', text: '[System Note: $|]' },
  ];

  function getSharedSnippets() {
    const raw = readSharedJson(SHARED_SNIPPETS_KEY);
    if (raw && typeof raw === 'object' && Array.isArray(raw.items)) {
      return raw.items
        .filter((x) => x && typeof x === 'object' && String(x.label || x.text || '').trim())
        .map((x, idx) => ({
          id: String(x.id || 'sn_' + idx),
          label: String(x.label || x.text || '').trim().slice(0, 24),
          text: String(x.text || ''),
        }));
    }
    return DEFAULT_SHARED_SNIPPETS.map((x) => ({ ...x }));
  }

  function saveSharedSnippets(items) {
    const clean = (Array.isArray(items) ? items : [])
      .filter((x) => x && typeof x === 'object' && String(x.label || x.text || '').trim())
      .map((x, idx) => ({
        id: String(x.id || 'sn_' + Date.now().toString(36) + '_' + idx),
        label: String(x.label || x.text || '').trim().slice(0, 24),
        text: String(x.text || ''),
      }));
    const next = { items: clean, updatedAt: Date.now() };
    writeSharedJson(SHARED_SNIPPETS_KEY, next);
    broadcastSuiteSync('snippets');
    return next;
  }

  function openSharedSnippetsManagerModal() {
    const old = DOC.getElementById('nnpr-snippets-mgr-modal');
    if (old) old.remove();
    const host = DOC.getElementById(ROOT_ID) || DOC.body;
    const mask = DOC.createElement('div');
    mask.id = 'nnpr-snippets-mgr-modal';
    mask.className = 'nnpr-submodal-mask';

    let items = getSharedSnippets();
    let editId = '';

    const renderInner = () => {
      const editing = editId ? items.find((x) => x.id === editId) || null : null;
      if (editId && !editing) editId = '';
      mask.innerHTML = `
        <div class="nnpr-submodal" style="width:min(520px,100%); max-height:84dvh;">
          <div class="nnpr-submodal-hd">
            <div>
              <strong>📌 全家桶共享常用语（与世界书同步）</strong>
              <div class="nnpr-muted" style="margin-top:2px;">支持用 <code>$|</code> 指定插入后光标落点，增删改即时同步</div>
            </div>
            <button type="button" class="nnpr-btn nnpr-btn-icon" data-snm-close="1">✕</button>
          </div>
          <div class="nnpr-submodal-bd" style="display:flex; flex-direction:column; gap:10px;">
            <div style="display:flex; flex-direction:column; gap:6px; padding:8px; border-radius:10px; background:var(--nn-bg-soft); border:1px solid var(--nn-border);">
              <input type="text" class="nnpr-input" id="nnpr-snm-label" placeholder="短标签（如：规则块 / 视角提醒）" value="${escapeHtml(editing ? editing.label : '')}" />
              <textarea class="nnpr-textarea" id="nnpr-snm-text" style="min-height:74px; font-size:12.5px;" placeholder="插入内容（可用 $| 指定光标位置，如 <rule>$|<\/rule>）...">${escapeHtml(editing ? editing.text : '')}</textarea>
              <div style="display:flex; gap:6px; justify-content:flex-end;">
                ${editing ? '<button type="button" class="nnpr-btn nnpr-btn-sm" data-snm-cancel-edit="1">取消编辑</button>' : ''}
                <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-snm-save="1">${editing ? '💾 保存修改' : '➕ 添加常用语'}</button>
              </div>
            </div>
            <div style="display:flex; flex-direction:column; gap:6px;">
              ${
                items.length === 0
                  ? '<div class="nnpr-empty" style="padding:10px;">暂无常用语，可在上方添加</div>'
                  : items
                      .map(
                        (it, idx) => `
                          <div style="display:flex; align-items:center; gap:6px; padding:7px 9px; border-radius:9px; background:var(--nn-bg-soft); border:1px solid var(--nn-border);">
                            <div style="flex:1; min-width:0;">
                              <div style="font-size:12.5px; font-weight:600;">${escapeHtml(it.label)}</div>
                              <div class="nnpr-muted" style="font-size:11px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(it.text)}</div>
                            </div>
                            <button type="button" class="nnpr-btn nnpr-btn-sm" data-snm-up="${idx}" ${idx === 0 ? 'disabled' : ''}>↑</button>
                            <button type="button" class="nnpr-btn nnpr-btn-sm" data-snm-down="${idx}" ${idx === items.length - 1 ? 'disabled' : ''}>↓</button>
                            <button type="button" class="nnpr-btn nnpr-btn-sm" data-snm-edit="${escapeHtml(it.id)}">✏️</button>
                            <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-snm-del="${escapeHtml(it.id)}">🗑️</button>
                          </div>
                        `
                      )
                      .join('')
              }
            </div>
          </div>
          <div class="nnpr-submodal-ft">
            <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-snm-close="1">完成</button>
          </div>
        </div>
      `;
    };

    mask.addEventListener('click', (e) => {
      if (e.target === mask || e.target.closest('[data-snm-close]')) {
        mask.remove();
        renderModalContent(true);
        return;
      }
      if (e.target.closest('[data-snm-cancel-edit]')) {
        editId = '';
        renderInner();
        return;
      }
      if (e.target.closest('[data-snm-save]')) {
        const lb = (mask.querySelector('#nnpr-snm-label')?.value || '').trim();
        const tx = mask.querySelector('#nnpr-snm-text')?.value || '';
        if (!lb && !tx.trim()) {
          notify('请填写常用语标签或正文', 'warning');
          return;
        }
        const curIdx = editId ? items.findIndex((x) => x.id === editId) : -1;
        const entry = {
          id: curIdx >= 0 ? items[curIdx].id : 'sn_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
          label: (lb || tx.trim()).slice(0, 24),
          text: tx || lb,
        };
        if (curIdx >= 0) items[curIdx] = entry;
        else items.push(entry);
        saveSharedSnippets(items);
        items = getSharedSnippets();
        editId = '';
        notify('共享常用语已保存', 'success');
        renderInner();
        return;
      }
      const upBtn = e.target.closest('[data-snm-up]');
      if (upBtn) {
        const i = Number(upBtn.dataset.snmUp);
        if (i > 0) {
          [items[i - 1], items[i]] = [items[i], items[i - 1]];
          saveSharedSnippets(items);
          renderInner();
        }
        return;
      }
      const dnBtn = e.target.closest('[data-snm-down]');
      if (dnBtn) {
        const i = Number(dnBtn.dataset.snmDown);
        if (i >= 0 && i < items.length - 1) {
          [items[i + 1], items[i]] = [items[i], items[i + 1]];
          saveSharedSnippets(items);
          renderInner();
        }
        return;
      }
      const edBtn = e.target.closest('[data-snm-edit]');
      if (edBtn) {
        editId = String(edBtn.dataset.snmEdit || '');
        renderInner();
        return;
      }
      const delBtn = e.target.closest('[data-snm-del]');
      if (delBtn) {
        const targetId = String(delBtn.dataset.snmDel || '');
        const i = items.findIndex((x) => x.id === targetId);
        if (i >= 0) {
          items.splice(i, 1);
          if (editId === targetId) editId = '';
          saveSharedSnippets(items);
          renderInner();
        }
      }
    });

    renderInner();
    host.appendChild(mask);
  }

  function getSharedScenesStore() {
    const raw = readSharedJson(SHARED_SCENES_KEY);
    if (raw && typeof raw === 'object' && Array.isArray(raw.scenes)) return raw;
    return { version: 1, updatedAt: 0, scenes: [] };
  }

  function saveSharedScenesStore(scenes) {
    const next = { version: 1, updatedAt: Date.now(), scenes: Array.isArray(scenes) ? scenes : [] };
    const ok = writeSharedJson(SHARED_SCENES_KEY, next);
    if (!ok) {
      notify('存储空间已满，场景卡保存失败（请先清理旧场景卡或前往聊天管家释放空间）', 'error');
      return null;
    }
    broadcastSuiteSync('scenes');
    return next;
  }

  function stripAllApiKeysDeep(obj) {
    if (Array.isArray(obj)) return obj.map(stripAllApiKeysDeep);
    if (obj && typeof obj === 'object') {
      const out = {};
      for (const [k, v] of Object.entries(obj)) {
        if (/^(apiKey|apikey|api_key|secretKey|accessToken)$/i.test(k)) {
          out[k] = '';
        } else {
          out[k] = stripAllApiKeysDeep(v);
        }
      }
      return out;
    }
    return obj;
  }

  function hasNonEmptyCustomCss(obj) {
    if (!obj || typeof obj !== 'object') return false;
    if (Array.isArray(obj)) return obj.some(hasNonEmptyCustomCss);
    for (const [k, v] of Object.entries(obj)) {
      if ((k === 'customCss' || k === 'customFontUrl') && typeof v === 'string' && v.trim()) return true;
      if ((k === 'customCssSkins' || k === 'customCssSlots') && Array.isArray(v) && v.some((x) => x && String(x.css || '').trim())) return true;
      if (v && typeof v === 'object' && hasNonEmptyCustomCss(v)) return true;
    }
    return false;
  }

  function stripNnbxMessagesDeep(obj) {
    if (Array.isArray(obj)) return obj.map(stripNnbxMessagesDeep);
    if (obj && typeof obj === 'object') {
      const out = {};
      for (const [k, v] of Object.entries(obj)) {
        if (k === 'messages') continue;
        out[k] = stripNnbxMessagesDeep(v);
      }
      return out;
    }
    return obj;
  }

  function exportSuiteBundleV2() {
    const data = {};
    for (const k of SUITE_BUNDLE_KEYS) {
      const val = readSharedJson(k);
      if (val !== null) {
        const cleaned = k === 'nnbx_chatbox_store_v1' ? stripNnbxMessagesDeep(val) : val;
        data[k] = stripAllApiKeysDeep(cleaned);
      }
    }
    const payload = {
      _app: 'ning-suite-bundle-v2',
      _exportedAt: new Date().toISOString(),
      _PRIVACY_WARNING: '⚠️ 宁宁全家桶合体配置备份（已强制剔除全部 API Key，但仍含个人分组/对话/快照，切勿外传公开！）',
      data,
    };
    const jsonStr = JSON.stringify(payload, null, 2);
    const d = new Date();
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const fname = `ning-suite-backup-PRIVATE-${dateStr}.json`;
    try {
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = (WIN.URL || URL).createObjectURL(blob);
      const a = DOC.createElement('a');
      a.href = url;
      a.download = fname;
      DOC.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { try { (WIN.URL || URL).revokeObjectURL(url); } catch { /* ignore */ } }, 1200);
      notify(`📦 已导出全家桶安全大备份（已 100% 剥离 API Key）：${fname}`, 'success');
    } catch {
      copyTextToClipboard(jsonStr);
      notify('下载被拦截，已将全家桶安全备份文本复制到剪贴板', 'warning');
    }
  }

  function restorePreserveApiKeys(existing, incoming) {
    if (Array.isArray(incoming)) {
      const localArr = Array.isArray(existing) ? existing : [];
      return incoming.map((item, idx) => {
        if (item && typeof item === 'object' && !Array.isArray(item)) {
          const match =
            item.id !== undefined
              ? localArr.find((x) => x && typeof x === 'object' && x.id === item.id)
              : localArr[idx];
          return restorePreserveApiKeys(match, item);
        }
        return item;
      });
    }
    if (!incoming || typeof incoming !== 'object') return incoming;
    const base = existing && typeof existing === 'object' && !Array.isArray(existing) ? existing : {};
    const out = { ...incoming };
    for (const [k, v] of Object.entries(out)) {
      if (/^(apiKey|apikey|api_key)$/i.test(k) && !v && base[k]) {
        out[k] = base[k];
      } else if (v && typeof v === 'object') {
        out[k] = restorePreserveApiKeys(base[k], v);
      }
    }
    return out;
  }

  function reloadSelfFromLocalStorageAfterBundle() {
    const rawSelf = readSharedJson(STORAGE_KEY);
    if (rawSelf) {
      const nextStore = normalizeStore(rawSelf);
      state.store = nextStore;
      try {
        const th = getTH();
        if (th && typeof th.insertOrAssignVariables === 'function') {
          th.insertOrAssignVariables({ [STORAGE_KEY]: nextStore }, { type: 'global' });
        }
      } catch { /* ignore */ }
    }
    try {
      const nextXt = loadXiantuanStore();
      if (nextXt && typeof nextXt === 'object') {
        xtStore.activeId = nextXt.activeId || '';
        xtStore.sessions = Array.isArray(nextXt.sessions) ? nextXt.sessions : [];
      }
    } catch { /* ignore */ }
    pullAppearanceFromShared(false);
    pullBannedFromShared();
    applyCustomFontAndCss();
    mountEntryButtons();
    syncSharedUfoFab();
  }

  function importSuiteBundleV2(rawText) {
    let parsed;
    try {
      parsed = JSON.parse(String(rawText || '').trim());
    } catch {
      notify('合体备份 JSON 格式无效', 'error');
      return;
    }
    const bundleData = parsed && typeof parsed === 'object' ? (parsed.data || parsed.keys) : null;
    if (!parsed || parsed._app !== 'ning-suite-bundle-v2' || !bundleData || typeof bundleData !== 'object') {
      notify('这不是有效的宁宁全家桶合体备份（ning-suite-bundle-v2）', 'error');
      return;
    }
    const keys = Object.keys(bundleData).filter((k) => SUITE_BUNDLE_KEYS.includes(k));
    if (keys.length === 0) {
      notify('备份中没有可还原的配置项', 'warning');
      return;
    }
    const hasCss = hasNonEmptyCustomCss(bundleData);
    if (!WIN.confirm(`确定导入全家桶合体备份吗？将还原 ${keys.length} 项配置（自动保留各插件本地已有 API Key 不被清空）。`)) return;
    if (hasCss && !WIN.confirm('检测到备份中包含自定义 CSS / 字体链接，确认一并还原吗？')) return;

    for (const k of keys) {
      const existing = readSharedJson(k);
      const merged = restorePreserveApiKeys(existing, bundleData[k]);
      if (k === 'nnbx_chatbox_store_v1' && existing && typeof existing === 'object' && merged && typeof merged === 'object') {
        if (Array.isArray(existing.messages) && !Array.isArray(merged.messages)) {
          merged.messages = existing.messages;
        }
      }
      writeSharedJson(k, merged);
    }
    reloadSelfFromLocalStorageAfterBundle();
    broadcastSuiteSync('all');
    notify(`📦 全家桶合体备份已还原（${keys.length} 项配置），已同步刷新全套插件！`, 'success');
    if (state.isOpen) renderModalContent(false);
  }

  function triggerSuiteBundleImportPicker() {
    const inp = DOC.createElement('input');
    inp.type = 'file';
    inp.accept = '.json';
    inp.onchange = (ev) => {
      const f = ev.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => importSuiteBundleV2(reader.result);
      reader.readAsText(f);
    };
    inp.click();
  }

  async function applySharedSceneCard(scene) {
    if (!scene) return;
    const logs = [];
    const warns = [];
    const tasks = [];
    const labels = [];

    // 世界书侧：优先用 wbSnap，没有再走旧的 wbSceneId
    if (scene.wbSnap && WIN.__NNWB_BRIDGE__ && typeof WIN.__NNWB_BRIDGE__.applyChatStateSnapshot === 'function') {
      labels.push('世界书快照');
      tasks.push(Promise.resolve(WIN.__NNWB_BRIDGE__.applyChatStateSnapshot(scene.wbSnap)));
    } else if (scene.wbSceneId && WIN.__NNWB_BRIDGE__ && typeof WIN.__NNWB_BRIDGE__.applySceneBinding === 'function') {
      labels.push('世界书套装');
      tasks.push(Promise.resolve(WIN.__NNWB_BRIDGE__.applySceneBinding({ wbSceneId: scene.wbSceneId, silentConfirm: true })));
    }

    // 预设侧：优先用 presetSnap，没有再走旧的 presetName/subPresetId/rotationPoolId
    if (scene.presetSnap && WIN.__NNPR_BRIDGE__ && typeof WIN.__NNPR_BRIDGE__.applyChatStateSnapshot === 'function') {
      labels.push('预设快照');
      tasks.push(Promise.resolve(WIN.__NNPR_BRIDGE__.applyChatStateSnapshot(scene.presetSnap)));
    } else if (
      (scene.presetName || scene.subPresetId || scene.rotationPoolId) &&
      WIN.__NNPR_BRIDGE__ &&
      typeof WIN.__NNPR_BRIDGE__.applySceneBinding === 'function'
    ) {
      labels.push('预设方案');
      tasks.push(
        Promise.resolve(WIN.__NNPR_BRIDGE__.applySceneBinding({
          presetName: scene.presetName || '',
          subPresetId: scene.subPresetId || '',
          rotationPoolId: scene.rotationPoolId || '',
          silentConfirm: true,
        }))
      );
    }

    if (scene.theme && ALL_THEMES.includes(scene.theme)) {
      state.store.theme = scene.theme;
      saveStore();
      pushAppearanceToShared(true);
      logs.push('主题外观');
    }

    const results = await Promise.allSettled(tasks);
    results.forEach((r, idx) => {
      const lb = labels[idx] || '部分配置';
      const val = r.status === 'fulfilled' ? r.value : null;
      const isOk = r.status === 'fulfilled' && val !== false && !(val && typeof val === 'object' && val.ok === false);
      if (val && typeof val === 'object' && val.missingPreset) {
        warns.push(`预设「${val.presetName || scene.presetName || ''}」已不存在`);
      } else if (isOk) {
        logs.push(lb);
      } else {
        warns.push(`${lb}未恢复`);
      }
    });

    const parts = [];
    if (logs.length) parts.push(logs.join(' + '));
    if (warns.length) parts.push('注意：' + warns.join('、'));
    notify(
      `🎬 已切换场景「${scene.icon || '✨'} ${scene.name}」${parts.length ? '（' + parts.join('；') + '）' : ''}`,
      warns.length ? 'warning' : 'success'
    );
    if (state.isOpen) renderModalContent(true);
  }

  function openSceneManagerModal() {
    const old = DOC.getElementById('nnpr-scene-mgr-modal');
    if (old) old.remove();
    const isLight = state.store.theme === 'light';
    const wrap = DOC.createElement('div');
    wrap.id = 'nnpr-scene-mgr-modal';
    wrap.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'right:0',
      'bottom:0',
      'width:100vw',
      'height:var(--tt-base-viewport-height, 100dvh)',
      'max-height:100vh',
      'z-index:2147483002',
      'background:rgba(0,0,0,0.58)',
      'display:flex',
      'align-items:flex-start',
      'justify-content:center',
      'overflow-y:auto',
      '-webkit-overflow-scrolling:touch',
      'padding:max(16px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) 14px max(16px, var(--tt-inset-bottom, env(safe-area-inset-bottom, 0px)))',
      'box-sizing:border-box',
      'backdrop-filter:blur(6px)',
    ].join(';') + ';';
    const boxBg = isLight ? 'rgba(252,253,255,0.97)' : 'rgba(26,30,46,0.95)';
    const boxFg = isLight ? '#1d2233' : '#f3f5fa';
    const fieldCss = `width:100%;box-sizing:border-box;padding:7px 9px;border-radius:10px;border:1px solid ${isLight ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.18)'};background:${isLight ? '#fff' : 'rgba(255,255,255,0.08)'};color:${boxFg};font-size:13px;`;
    const btnCss = `padding:6px 10px;border-radius:9px;border:1px solid ${isLight ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.18)'};background:${isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.10)'};color:${boxFg};font-size:12px;cursor:pointer;`;

    let draftPreset = '';
    let capturing = false;
    const expandedViewIds = new Set();

    const captureSnapshotPayload = async () => {
      let wbSnap = null;
      let presetSnap = null;
      const okParts = [];
      const missParts = [];

      try {
        if (WIN.__NNWB_BRIDGE__ && typeof WIN.__NNWB_BRIDGE__.captureChatStateSnapshot === 'function') {
          const rawWb = await WIN.__NNWB_BRIDGE__.captureChatStateSnapshot();
          wbSnap = rawWb ? stripAllApiKeysDeep(rawWb) : null;
          if (wbSnap) okParts.push('世界书');
          else missParts.push('世界书');
        } else {
          missParts.push('世界书');
        }
      } catch (err) {
        console.warn('[ufo] capture wbSnap failed:', err);
        missParts.push('世界书');
      }

      try {
        if (WIN.__NNPR_BRIDGE__ && typeof WIN.__NNPR_BRIDGE__.captureChatStateSnapshot === 'function') {
          const rawPr = await WIN.__NNPR_BRIDGE__.captureChatStateSnapshot();
          presetSnap = rawPr ? stripAllApiKeysDeep(rawPr) : null;
          if (presetSnap) okParts.push('预设');
          else missParts.push('预设');
        } else {
          missParts.push('预设');
        }
      } catch (err) {
        console.warn('[ufo] capture presetSnap failed:', err);
        missParts.push('预设');
      }

      return { wbSnap, presetSnap, okParts, missParts };
    };

    const captureCurrentSceneCard = async () => {
      if (capturing) return;
      capturing = true;
      try {
        const rawName = (wrap.querySelector('#nnpr-sc-name')?.value || '').trim();
        const nowStr = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });
        const name = rawName || `场景 ${nowStr}`;
        const icon = ((wrap.querySelector('#nnpr-sc-icon')?.value || '🎬').trim().slice(0, 4)) || '🎬';
        const theme = wrap.querySelector('#nnpr-sc-theme')?.value || '';

        const { wbSnap, presetSnap, okParts, missParts } = await captureSnapshotPayload();

        if (!wbSnap && !presetSnap && !theme) {
          notify('未检测到可抓取的世界书或预设（请确认插件已加载）', 'warning');
          return;
        }

        const st = getSharedScenesStore();
        st.scenes.push({
          id: 'sc_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
          icon,
          name,
          wbSceneId: '',
          presetName: presetSnap?.presetName || '',
          subPresetId: '',
          rotationPoolId: '',
          theme,
          wbSnap,
          presetSnap,
          updatedAt: Date.now(),
        });
        const saved = saveSharedScenesStore(st.scenes);
        if (!saved) return;
        const tip = missParts.length > 0
          ? `已保存「${icon} ${name}」（已抓：${okParts.join('+') || '主题'}；未抓到：${missParts.join('+')}）`
          : `已一步保存「${icon} ${name}」（${okParts.join(' + ')}）`;
        notify(tip, missParts.length > 0 ? 'warning' : 'success');
        draftPreset = '';
        renderMgr();
      } finally {
        capturing = false;
      }
    };

    const overwriteSceneCard = async (sceneId) => {
      if (capturing) return;
      const st = getSharedScenesStore();
      const idx = st.scenes.findIndex((x) => x.id === sceneId);
      if (idx < 0) return;
      const sc = st.scenes[idx];
      if (!WIN.confirm(`确定用当前状态原位覆盖场景卡「${sc.icon || '✨'} ${sc.name}」吗？（保留原名称与图标，更新世界书与预设快照）`)) return;
      capturing = true;
      try {
        const { wbSnap, presetSnap, okParts, missParts } = await captureSnapshotPayload();
        if (!wbSnap && !presetSnap) {
          notify('未检测到可抓取的世界书或预设（请确认插件已加载）', 'warning');
          return;
        }
        st.scenes[idx] = {
          ...sc,
          id: sc.id,
          icon: sc.icon,
          name: sc.name,
          presetName: presetSnap?.presetName || sc.presetName || '',
          wbSnap,
          presetSnap,
          updatedAt: Date.now(),
        };
        const saved = saveSharedScenesStore(st.scenes);
        if (!saved) return;
        const tip = missParts.length > 0
          ? `已覆盖「${sc.icon || '✨'} ${sc.name}」（已更新：${okParts.join('+')}；未抓到：${missParts.join('+')}）`
          : `已原位覆盖「${sc.icon || '✨'} ${sc.name}」（${okParts.join(' + ')}）`;
        notify(tip, missParts.length > 0 ? 'warning' : 'success');
        renderMgr();
      } finally {
        capturing = false;
      }
    };

    const extractWbSnapBooks = (wbSnap) => {
      if (!wbSnap || typeof wbSnap !== 'object') return [];
      const res = [];
      const seen = new Set();
      const pushBook = (name, entriesRaw) => {
        const bn = String(name || '').trim();
        if (!bn || seen.has(bn)) return;
        seen.add(bn);
        let names = [];
        if (Array.isArray(entriesRaw)) {
          names = entriesRaw.map((e) => (typeof e === 'string' ? e : String(e?.name || e?.comment || e?.uid || e?.id || ''))).filter(Boolean);
        } else if (entriesRaw && typeof entriesRaw === 'object') {
          const arr = entriesRaw.enabledNames || entriesRaw.enabledEntries || entriesRaw.entries || entriesRaw.enabledUids || [];
          if (Array.isArray(arr)) {
            names = arr.map((e) => (typeof e === 'string' ? e : String(e?.name || e?.comment || e?.uid || e?.id || ''))).filter(Boolean);
          }
        }
        res.push({ name: bn, entries: names });
      };
      if (Array.isArray(wbSnap.books)) {
        wbSnap.books.forEach((b) => {
          if (typeof b === 'string') pushBook(b, wbSnap.enabledNamesByBook?.[b] || wbSnap.entriesByBook?.[b] || wbSnap.bookStates?.[b]);
          else if (b && typeof b === 'object') pushBook(b.name || b.bookName, b);
        });
      }
      const globalList = wbSnap.globalBooks || wbSnap.activeGlobalBooks || wbSnap.activeBooks || [];
      if (Array.isArray(globalList)) {
        globalList.forEach((b) => {
          if (typeof b === 'string') pushBook(b, wbSnap.enabledNamesByBook?.[b] || wbSnap.entriesByBook?.[b] || wbSnap.bookStates?.[b]);
          else if (b && typeof b === 'object') pushBook(b.name || b.bookName, b);
        });
      }
      const maps = [wbSnap.enabledNamesByBook, wbSnap.entriesByBook, wbSnap.bookStates, (!Array.isArray(wbSnap.books) && wbSnap.books && typeof wbSnap.books === 'object') ? wbSnap.books : null];
      maps.forEach((m) => {
        if (m && typeof m === 'object') {
          Object.entries(m).forEach(([k, v]) => pushBook(k, v));
        }
      });
      return res;
    };

    const renderScenePreviewBlock = (sc, prOpts, wbOpts) => {
      const boxStyle = `margin-top:6px;padding:7px 9px;border-radius:8px;font-size:11.5px;line-height:1.45;background:${isLight ? 'rgba(0,0,0,0.035)' : 'rgba(0,0,0,0.22)'};border:1px dashed ${isLight ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.16)'};`;
      const detStyle = `margin:4px 0;`;
      const sumStyle = `cursor:pointer;font-weight:600;user-select:none;`;
      const listStyle = `margin:4px 0 2px 12px;display:flex;flex-direction:column;gap:2px;max-height:140px;overflow-y:auto;opacity:0.88;`;
      const hasSnap = Boolean(sc.presetSnap || sc.wbSnap);
      if (!hasSnap) {
        const subObj = (prOpts.subPresets || []).find((s) => s.id === sc.subPresetId);
        const rotObj = (prOpts.rotationPools || []).find((r) => r.id === sc.rotationPoolId);
        let wbLabel = sc.wbSceneId || '';
        if (wbLabel.startsWith('gp:')) {
          const gid = wbLabel.slice(3);
          const gp = (wbOpts.globalPresets || []).find((g) => g.id === gid);
          wbLabel = gp ? `全局预设「${gp.name}」` : wbLabel;
        } else if (wbLabel) {
          const ws = (wbOpts.scenes || []).find((w) => w.id === wbLabel);
          wbLabel = ws ? `套装「${ws.name}」` : wbLabel;
        }
        const rows = [];
        if (sc.presetName) rows.push(`<div>🧩 绑定预设：<b>${escapeHtml(sc.presetName)}</b></div>`);
        if (sc.subPresetId) rows.push(`<div>📌 绑定子预设：${escapeHtml(subObj ? subObj.name : sc.subPresetId)}</div>`);
        if (sc.rotationPoolId) rows.push(`<div>🎡 绑定轮换池：${escapeHtml(rotObj ? rotObj.name : sc.rotationPoolId)}</div>`);
        if (wbLabel) rows.push(`<div>📚 绑定世界书：${escapeHtml(wbLabel)}</div>`);
        if (sc.theme) rows.push(`<div>🎨 绑定主题：${escapeHtml(sc.theme)}</div>`);
        return `<div style="${boxStyle}">${rows.length ? rows.join('') : '<div style="opacity:0.7;">暂无绑定项</div>'}</div>`;
      }
      const parts = [];
      if (sc.presetSnap) {
        const pName = sc.presetSnap.presetName || sc.presetName || '未命名预设';
        const enabledNames = Array.isArray(sc.presetSnap.enabledNames)
          ? sc.presetSnap.enabledNames
          : Array.isArray(sc.presetSnap.enabledIds)
          ? sc.presetSnap.enabledIds
          : [];
        parts.push(`
          <details style="${detStyle}">
            <summary style="${sumStyle}">🧩 预设：${escapeHtml(pName)}（开启 ${enabledNames.length} 条）</summary>
            <div style="${listStyle}">
              ${enabledNames.length === 0 ? '<div style="opacity:0.7;">（无开启条目）</div>' : enabledNames.map((n) => `<div>• ${escapeHtml(String(n))}</div>`).join('')}
            </div>
          </details>
        `);
      }
      if (sc.wbSnap) {
        const books = extractWbSnapBooks(sc.wbSnap);
        parts.push(`
          <details style="${detStyle}">
            <summary style="${sumStyle}">📚 全局世界书：${books.length} 本</summary>
            <div style="margin:4px 0 2px 10px;display:flex;flex-direction:column;gap:3px;">
              ${
                books.length === 0
                  ? '<div style="opacity:0.7;">（未启用全局世界书）</div>'
                  : books
                      .map(
                        (bk) => `
                          <details style="margin:2px 0;">
                            <summary style="cursor:pointer;user-select:none;">📖 ${escapeHtml(bk.name)}（开启 ${bk.entries.length} 条）</summary>
                            <div style="${listStyle}">
                              ${bk.entries.length === 0 ? '<div style="opacity:0.7;">（无开启条目明细）</div>' : bk.entries.map((en) => `<div>• ${escapeHtml(String(en))}</div>`).join('')}
                            </div>
                          </details>
                        `
                      )
                      .join('')
              }
            </div>
          </details>
        `);
      }
      if (sc.theme) {
        parts.push(`<div style="margin-top:3px;opacity:0.85;">🎨 同步主题：${escapeHtml(sc.theme)}</div>`);
      }
      return `<div style="${boxStyle}">${parts.join('')}</div>`;
    };

    const renderMgr = () => {
      const store = getSharedScenesStore();
      const prOpts = WIN.__NNPR_BRIDGE__?.getSceneOptions?.() || { presets: [], subPresets: [], rotationPools: [] };
      const wbOpts = WIN.__NNWB_BRIDGE__?.getSceneOptions?.() || { scenes: [] };
      const filteredSubs = draftPreset ? (prOpts.subPresets || []).filter((s) => s.presetName === draftPreset) : (prOpts.subPresets || []);
      const filteredRots = draftPreset ? (prOpts.rotationPools || []).filter((r) => r.presetName === draftPreset) : (prOpts.rotationPools || []);
      wrap.innerHTML = `
        <div style="width:100%;max-width:440px;margin:auto 0;flex-shrink:0;background:${boxBg};color:${boxFg};border-radius:16px;padding:14px;border:1px solid ${isLight ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.18)'};box-shadow:0 18px 42px rgba(0,0,0,0.4);">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <strong style="font-size:14px;">🎬 管理全家桶一键场景卡</strong>
            <button type="button" style="${btnCss}" data-sc="close">关闭</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;padding:10px;border-radius:12px;margin-bottom:12px;background:${isLight ? 'rgba(62,110,235,0.07)' : 'rgba(130,170,255,0.12)'};border:1px solid ${isLight ? 'rgba(62,110,235,0.18)' : 'rgba(130,170,255,0.28)'};">
            <div style="display:flex;gap:6px;">
              <input type="text" id="nnpr-sc-icon" value="🎬" style="${fieldCss}width:54px;text-align:center;" />
              <input type="text" id="nnpr-sc-name" placeholder="起个名，如：现代甜饼" style="${fieldCss}flex:1;" />
            </div>
            <button type="button" style="${btnCss};width:100%;padding:8px 10px;background:${isLight ? 'rgba(62,110,235,0.16)' : 'rgba(110,150,255,0.36)'};border-color:${isLight ? 'rgba(62,110,235,0.3)' : 'rgba(130,170,255,0.42)'};font-weight:700;" data-sc="capture-scene" data-ufo="capture-scene">📸 一键抓取当前状态</button>
            <div style="font-size:11px;opacity:0.74;line-height:1.4;">直接打包此刻开着的世界书 + 当前预设开关（不绑聊天，换卡/新开也能一键切）</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:12px;">
            ${store.scenes.length === 0 ? '<div style="font-size:12px;opacity:0.7;">还没有场景卡，点上面「📸 一键抓取当前状态」秒建一张～</div>' : store.scenes.map((sc) => {
              const isViewing = expandedViewIds.has(sc.id);
              return `
              <div style="padding:7px 9px;border-radius:10px;background:${isLight ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.07)'};">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
                  <span style="font-size:12.5px;display:inline-flex;align-items:center;gap:5px;min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(sc.icon || '✨')} <b>${escapeHtml(sc.name)}</b>${(sc.wbSnap || sc.presetSnap) ? `<span style="font-size:10px;padding:1px 5px;border-radius:999px;background:${isLight ? 'rgba(62,110,235,0.12)' : 'rgba(130,170,255,0.22)'};opacity:0.9;">📸 快照</span>` : ''}</span>
                  <div style="display:inline-flex;align-items:center;gap:4px;flex-shrink:0;">
                    <button type="button" style="${btnCss};padding:4px 7px;font-size:11.5px;${isViewing ? 'border-color:rgba(110,150,255,0.55);' : ''}" data-sc="view-scene" data-id="${escapeHtml(sc.id)}">👁️ 看内容</button>
                    <button type="button" style="${btnCss};padding:4px 7px;font-size:11.5px;" data-sc="overwrite-scene" data-id="${escapeHtml(sc.id)}">🔄 覆盖</button>
                    <button type="button" style="${btnCss};padding:4px 7px;font-size:11.5px;color:#ff6b7a;" data-sc="del" data-id="${escapeHtml(sc.id)}">删</button>
                  </div>
                </div>
                ${isViewing ? renderScenePreviewBlock(sc, prOpts, wbOpts) : ''}
              </div>`;
            }).join('')}
          </div>
          <details style="padding-top:8px;border-top:1px dashed ${isLight ? 'rgba(0,0,0,0.15)' : 'rgba(255,255,255,0.16)'};">
            <summary style="font-size:12.5px;font-weight:600;cursor:pointer;margin-bottom:7px;">➕ 手动绑定新建场景卡（兼容旧版下拉）</summary>
            <div style="display:flex;flex-direction:column;gap:7px;">
              <select id="nnpr-sc-preset" style="${fieldCss}">
                <option value="">— 绑定预设（可选，选后自动过滤子预设与轮换池）—</option>
                ${(prOpts.presets || []).map((n) => `<option value="${escapeHtml(n)}" ${draftPreset === n ? 'selected' : ''}>🧵 ${escapeHtml(n)}</option>`).join('')}
              </select>
              <select id="nnpr-sc-sub" style="${fieldCss}">
                <option value="">— 绑定子预设方案（可选）—</option>
                ${filteredSubs.map((s) => `<option value="${escapeHtml(s.id)}">📌 ${escapeHtml(s.presetName)} / ${escapeHtml(s.name)}</option>`).join('')}
              </select>
              <select id="nnpr-sc-rot" style="${fieldCss}">
                <option value="">— 绑定小剧场轮换池（可选）—</option>
                ${filteredRots.map((r) => `<option value="${escapeHtml(r.id)}">🎡 ${escapeHtml(r.presetName)} / ${escapeHtml(r.name)}</option>`).join('')}
              </select>
              ${
                (wbOpts.globalPresets || []).length > 0 || (wbOpts.scenes || []).length > 0
                  ? `<select id="nnpr-sc-wb" style="${fieldCss}">
                      <option value="">— 绑定世界书套装 / 全局预设（可选）—</option>
                      ${(wbOpts.globalPresets || []).map((g) => `<option value="gp:${escapeHtml(g.id)}">🌐 全局统一预设：${escapeHtml(g.name)}</option>`).join('')}
                      ${(wbOpts.scenes || []).map((w) => `<option value="${escapeHtml(w.id)}">📖 ${escapeHtml(w.name)}</option>`).join('')}
                    </select>`
                  : ''
              }
              <select id="nnpr-sc-theme" style="${fieldCss}">
                <option value="">— 同步切换主题（可选）—</option>
                <option value="light">☀️ 日间</option>
                <option value="dark">🌙 夜间</option>
                <option value="glass-dark">🫧 夜间玻璃</option>
                <option value="glass-ice">🧊 冰川玻璃</option>
                <option value="glass-ios26">🍏 iOS26玻璃</option>
              </select>
              <button type="button" style="${btnCss};background:rgba(110,150,255,0.32);font-weight:600;" data-sc="add">💾 保存场景卡</button>
            </div>
          </details>
        </div>
      `;
      upgradeAllSelects(wrap);
    };
    renderMgr();
    wrap.addEventListener('change', (e) => {
      if (e.target.id === 'nnpr-sc-preset') {
        const curName = wrap.querySelector('#nnpr-sc-name')?.value || '';
        const curIcon = wrap.querySelector('#nnpr-sc-icon')?.value || '🎬';
        draftPreset = e.target.value || '';
        renderMgr();
        const ni = wrap.querySelector('#nnpr-sc-name');
        const ii = wrap.querySelector('#nnpr-sc-icon');
        if (ni) ni.value = curName;
        if (ii) ii.value = curIcon;
        const det = wrap.querySelector('details');
        if (det) det.open = true;
      }
    });
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) { wrap.remove(); return; }
      const b = e.target.closest('[data-sc]');
      if (!b) return;
      const act = b.dataset.sc;
      if (act === 'close') { wrap.remove(); }
      else if (act === 'capture-scene') { captureCurrentSceneCard(); }
      else if (act === 'overwrite-scene') { overwriteSceneCard(b.dataset.id); }
      else if (act === 'view-scene') {
        const sid = b.dataset.id;
        if (expandedViewIds.has(sid)) expandedViewIds.delete(sid);
        else expandedViewIds.add(sid);
        renderMgr();
      }
      else if (act === 'del') {
        expandedViewIds.delete(b.dataset.id);
        const st = getSharedScenesStore();
        saveSharedScenesStore(st.scenes.filter((x) => x.id !== b.dataset.id));
        renderMgr();
      } else if (act === 'add') {
        const name = wrap.querySelector('#nnpr-sc-name')?.value.trim() || '';
        if (!name) { notify('请填写场景卡名称', 'warning'); return; }
        const st = getSharedScenesStore();
        st.scenes.push({
          id: 'sc_' + Date.now().toString(36),
          icon: wrap.querySelector('#nnpr-sc-icon')?.value.trim() || '✨',
          name,
          wbSceneId: wrap.querySelector('#nnpr-sc-wb')?.value || '',
          presetName: wrap.querySelector('#nnpr-sc-preset')?.value || '',
          subPresetId: wrap.querySelector('#nnpr-sc-sub')?.value || '',
          rotationPoolId: wrap.querySelector('#nnpr-sc-rot')?.value || '',
          theme: wrap.querySelector('#nnpr-sc-theme')?.value || '',
        });
        if (!saveSharedScenesStore(st.scenes)) return;
        notify(`已保存场景卡「${name}」`, 'success');
        draftPreset = '';
        renderMgr();
      }
    });
    (DOC.documentElement || DOC.body).appendChild(wrap);
  }

  let ufoMiniOutsideCleanup = null;

  function closeSharedUfoMiniMenu() {
    if (typeof ufoMiniOutsideCleanup === 'function') {
      try { ufoMiniOutsideCleanup(); } catch { /* ignore */ }
      ufoMiniOutsideCleanup = null;
    }
    try { DOC.getElementById(SHARED_UFO_MINI_ID)?.remove(); } catch { /* ignore */ }
  }

  function renderSharedUfoMiniMenu(fab) {
    const existingMini = DOC.getElementById(SHARED_UFO_MINI_ID);
    if (existingMini) {
      closeSharedUfoMiniMenu();
      return;
    }
    try { DOC.getElementById(SHARED_UFO_PANEL_ID)?.remove(); } catch { /* ignore */ }
    const fabEl = fab || DOC.getElementById(SHARED_UFO_FAB_ID);
    if (fabEl && fabEl.dataset.owner && fabEl.dataset.owner !== UFO_OWNER_ID) return;

    const curTheme = state.store.theme || 'glass-dark';
    const isLight = curTheme === 'light' || curTheme === 'glass-ice' || curTheme === 'glass-ios26';
    const cardBg = isLight ? 'rgba(255,255,255,0.95)' : 'rgba(24,28,44,0.94)';
    const cardColor = isLight ? '#182033' : '#f3f5fa';
    const cardBorder = isLight ? 'rgba(24,32,51,0.14)' : 'rgba(255,255,255,0.18)';
    const btnBg = isLight ? 'rgba(24,32,51,0.06)' : 'rgba(255,255,255,0.11)';
    const btnBorder = isLight ? 'rgba(24,32,51,0.12)' : 'rgba(255,255,255,0.16)';
    const btnDisBg = isLight ? 'rgba(24,32,51,0.03)' : 'rgba(255,255,255,0.03)';
    const btnDisColor = isLight ? 'rgba(24,32,51,0.36)' : 'rgba(255,255,255,0.38)';
    const footBorder = isLight ? 'rgba(24,32,51,0.10)' : 'rgba(255,255,255,0.12)';
    const footBtnBg = isLight ? 'rgba(62,110,235,0.10)' : 'rgba(130,170,255,0.18)';
    const footBtnColor = isLight ? '#1f4bcc' : '#dce8ff';
    const footSubColor = isLight ? '#4b5568' : 'rgba(243,245,250,0.76)';

    const plugins = getSuite6PluginsList();

    const vw = WIN.innerWidth || 390;
    const vh = WIN.innerHeight || 700;
    const menuW = Math.min(264, vw - 24);
    const estH = 216;
    const rect = fabEl ? fabEl.getBoundingClientRect() : { left: vw - 56, right: vw - 10, top: 220, bottom: 266, width: 46, height: 46 };
    const fabCenterX = rect.left + (rect.width || 46) / 2;
    const rawLeft = fabCenterX < vw / 2 ? rect.left : rect.right - menuW;
    const left = Math.max(12, Math.min(vw - menuW - 12, Math.round(rawLeft)));
    const aboveTop = rect.top - estH - 10;
    const belowTop = rect.bottom + 10;
    const rawTop = aboveTop >= 12 ? aboveTop : belowTop;
    const top = Math.max(12, Math.min(vh - estH - 12, Math.round(rawTop)));

    const menu = DOC.createElement('div');
    menu.id = SHARED_UFO_MINI_ID;
    menu.dataset.owner = UFO_OWNER_ID;
    menu.style.cssText = `position:fixed;left:${left}px;top:${top}px;width:${menuW}px;z-index:2147482999;background:${cardBg};color:${cardColor};border:1px solid ${cardBorder};border-radius:16px;padding:10px;box-shadow:0 14px 36px rgba(0,0,0,${isLight ? '0.18' : '0.45'});backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-sizing:border-box;`;
    menu.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:9px;">
        ${plugins.map(([id, label, ok]) => `
          <button type="button" data-ufo-mini="open" data-id="${id}" ${ok ? '' : 'disabled'} style="padding:11px 8px;border-radius:12px;border:1px solid ${btnBorder};background:${ok ? btnBg : btnDisBg};color:${ok ? cardColor : btnDisColor};font-size:13px;font-weight:600;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:${ok ? 'pointer' : 'not-allowed'};" title="${label}${ok ? '' : '（未安装）'}">${label}</button>
        `).join('')}
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding-top:8px;border-top:1px solid ${footBorder};">
        <button type="button" data-ufo-mini="full" style="flex:1;padding:6px 7px;border-radius:9px;border:none;background:${footBtnBg};color:${footBtnColor};font-size:11.5px;font-weight:600;cursor:pointer;white-space:nowrap;">🛸 打开完整总控舱</button>
        <button type="button" data-ufo-mini="set-menu" style="padding:6px 7px;border-radius:9px;border:1px solid ${btnBorder};background:transparent;color:${footSubColor};font-size:11px;cursor:pointer;white-space:nowrap;">📌 切回默认全面板</button>
      </div>
    `;

    menu.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ufo-mini]');
      if (!b) return;
      const act = b.dataset.ufoMini;
      if (act === 'open') {
        closeSharedUfoMiniMenu();
        openSuitePluginById(b.dataset.id);
      } else if (act === 'full') {
        closeSharedUfoMiniMenu();
        toggleSharedUfoPanel(false);
      } else if (act === 'set-menu') {
        saveSharedUfoConfig({ clickMode: 'menu' });
        closeSharedUfoMiniMenu();
        toggleSharedUfoPanel(false);
      }
    });

    (DOC.documentElement || DOC.body).appendChild(menu);
    const actualRect = menu.getBoundingClientRect();
    if (actualRect && actualRect.height > 0) {
      const adjAbove = rect.top - actualRect.height - 10;
      const adjTop = adjAbove >= 12 ? adjAbove : Math.min(vh - actualRect.height - 12, rect.bottom + 10);
      menu.style.top = `${Math.max(12, Math.round(adjTop))}px`;
    }

    const onOutside = (e) => {
      const t = e.target;
      if (menu.contains(t) || (fabEl && fabEl.contains(t))) return;
      closeSharedUfoMiniMenu();
    };
    const timer = setTimeout(() => {
      DOC.addEventListener('mousedown', onOutside, true);
      DOC.addEventListener('touchstart', onOutside, { capture: true, passive: true });
    }, 0);
    ufoMiniOutsideCleanup = () => {
      clearTimeout(timer);
      DOC.removeEventListener('mousedown', onOutside, true);
      DOC.removeEventListener('touchstart', onOutside, true);
    };
  }

  function toggleSharedUfoPanel(forceClose = false) {
    closeSharedUfoMiniMenu();
    const existing = DOC.getElementById(SHARED_UFO_PANEL_ID);
    if (existing) { existing.remove(); return; }
    if (forceClose) return;
    const fab = DOC.getElementById(SHARED_UFO_FAB_ID);
    if (fab && fab.dataset.owner && fab.dataset.owner !== UFO_OWNER_ID) return;
    const cfg = getSharedUfoConfig();
    const panel = DOC.createElement('div');
    panel.id = SHARED_UFO_PANEL_ID;
    panel.dataset.owner = UFO_OWNER_ID;
    panel.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'right:0',
      'bottom:0',
      'width:100vw',
      'height:var(--tt-base-viewport-height, 100dvh)',
      'max-height:100vh',
      'z-index:999995',
      'display:flex',
      'align-items:flex-start',
      'justify-content:center',
      'overflow-y:auto',
      '-webkit-overflow-scrolling:touch',
      'padding:max(16px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) 14px max(16px, var(--tt-inset-bottom, env(safe-area-inset-bottom, 0px)))',
      'box-sizing:border-box',
      'background:rgba(8,12,22,0.35)',
    ].join(';') + ';';
    const plugins = getSuite6PluginsList();
    const themes = [
      ['light', '☀️ 日间'],
      ['dark', '🌙 夜间'],
      ['glass-dark', '🫧 夜间玻璃'],
      ['glass-ice', '🧊 冰川玻璃'],
      ['glass-ios26', '🍏 iOS26'],
    ];
    const curTheme = state.store.theme || 'glass-dark';
    const curOp = state.store.glassOpacity ?? 45;
    const curBlur = state.store.glassBlur ?? 16;
    panel.innerHTML = `
      <div style="width:100%;max-width:348px;margin:auto 0;flex-shrink:0;background:rgba(28,32,48,0.90);color:#f3f5fa;border-radius:18px;padding:14px;border:1px solid rgba(255,255,255,0.18);box-shadow:0 18px 44px rgba(0,0,0,0.45);backdrop-filter:blur(18px);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong style="font-size:14px;">🛸 外星飞船总控舱</strong>
          <button type="button" data-ufo="close" style="background:rgba(255,255,255,0.12);border:none;color:#fff;border-radius:8px;padding:4px 9px;font-size:12px;cursor:pointer;">关闭</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px;">
          ${plugins.map(([id, label, ok]) => `
            <div style="display:flex;gap:4px;align-items:center;min-width:0;">
              <button type="button" data-ufo="open" data-id="${id}" ${ok ? '' : 'disabled'} style="flex:1;min-width:0;text-align:left;padding:8px 7px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:${ok ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.03)'};color:${ok ? '#fff' : 'rgba(255,255,255,0.4)'};font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:${ok ? 'pointer' : 'not-allowed'};" title="${label}${ok ? '' : '（未安装）'}">${label}</button>
              <button type="button" data-ufo="pin" data-id="${id}" title="设为单击飞船快捷打开" style="padding:8px 6px;border-radius:10px;border:1px solid rgba(255,255,255,0.14);background:${cfg.quickTarget === id ? 'rgba(245,197,66,0.28)' : 'rgba(255,255,255,0.06)'};color:#fff;font-size:11px;flex-shrink:0;cursor:pointer;">${cfg.quickTarget === id ? '⭐' : '☆'}</button>
            </div>`).join('')}
        </div>
        <div style="font-size:11.5px;opacity:0.75;margin-bottom:6px;">🎨 全家桶主题与毛玻璃</div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:8px;">
          ${themes.map(([t, lb]) => `<button type="button" data-ufo="theme" data-val="${t}" style="padding:5px 8px;border-radius:999px;border:1px solid rgba(255,255,255,0.16);background:${curTheme === t ? 'rgba(130,170,255,0.35)' : 'rgba(255,255,255,0.08)'};color:#fff;font-size:11.5px;cursor:pointer;">${lb}</button>`).join('')}
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;margin-bottom:12px;font-size:11.5px;opacity:0.88;">
          <label style="display:flex;align-items:center;gap:8px;"><span>透明度 <b id="nnpr-ufo-op-val">${curOp}%</b></span><input type="range" id="nnpr-ufo-op" min="15" max="85" value="${curOp}" style="flex:1;" /></label>
          <label style="display:flex;align-items:center;gap:8px;"><span>模糊度 <b id="nnpr-ufo-blur-val">${curBlur}px</b></span><input type="range" id="nnpr-ufo-blur" min="4" max="32" value="${curBlur}" style="flex:1;" /></label>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span style="font-size:11.5px;opacity:0.75;">🎬 一键场景切换卡</span>
          <button type="button" data-ufo="scene-mgr" style="background:rgba(255,255,255,0.10);border:none;color:#fff;border-radius:7px;padding:2px 7px;font-size:11px;cursor:pointer;">➕ 管理</button>
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:12px;">
          ${(() => {
            const scs = getSharedScenesStore().scenes || [];
            if (scs.length === 0) return '<span style="font-size:11px;opacity:0.55;">暂无场景卡，点右上「➕ 管理」新建</span>';
            return scs.map((sc) => `<button type="button" data-ufo="scene-apply" data-id="${escapeHtml(sc.id)}" style="padding:5px 9px;border-radius:999px;border:1px solid rgba(255,255,255,0.18);background:rgba(130,170,255,0.18);color:#fff;font-size:11.5px;cursor:pointer;">${escapeHtml(sc.icon || '✨')} ${escapeHtml(sc.name)}</button>`).join('');
          })()}
        </div>
        <div style="font-size:11.5px;opacity:0.75;margin-bottom:5px;">🛸 悬浮球形态</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
          ${[
            ['strip', '📏 极细边条'],
            ['ufo', '🛸 半透明飞船'],
          ].map(([v, lb]) => `<button type="button" data-ufo="fab-style" data-val="${v}" style="flex:1;padding:6px 8px;border-radius:999px;border:1px solid rgba(255,255,255,0.18);background:${cfg.fabStyle === v ? 'rgba(130,170,255,0.38)' : 'rgba(255,255,255,0.08)'};color:#fff;font-size:11.5px;font-weight:${cfg.fabStyle === v ? '600' : '400'};cursor:pointer;">${cfg.fabStyle === v ? '✓ ' : ''}${lb}</button>`).join('')}
        </div>
        <div style="font-size:11.5px;opacity:0.75;margin-bottom:5px;">👆 单击行为</div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:10px;">
          ${[
            ['menu', '🛸 完整总控舱'],
            ['mini', '🧩 极简 6 格快开'],
            ['quick', '⚡ 直达常用插件'],
          ].map(([v, lb]) => `<button type="button" data-ufo="set-mode" data-val="${v}" style="padding:5px 8px;border-radius:999px;border:1px solid rgba(255,255,255,0.18);background:${cfg.clickMode === v ? 'rgba(130,170,255,0.38)' : 'rgba(255,255,255,0.08)'};color:#fff;font-size:11.5px;font-weight:${cfg.clickMode === v ? '600' : '400'};cursor:pointer;">${cfg.clickMode === v ? '✓ ' : ''}${lb}</button>`).join('')}
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" data-ufo="suite-export" style="flex:1;padding:6px 8px;border-radius:9px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.07);color:#fff;font-size:11.5px;cursor:pointer;">📦 6件套 0-Key 备份</button>
          <button type="button" data-ufo="suite-import" style="flex:1;padding:6px 8px;border-radius:9px;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.07);color:#fff;font-size:11.5px;cursor:pointer;">📥 导入合体备份</button>
        </div>
      </div>
    `;
    panel.addEventListener('input', (e) => {
      if (e.target.id === 'nnpr-ufo-op') {
        const v = Number(e.target.value) || 45;
        state.store.glassOpacity = v;
        const lbl = panel.querySelector('#nnpr-ufo-op-val');
        if (lbl) lbl.textContent = `${v}%`;
        saveStore();
        pushAppearanceToShared(true);
        const root = DOC.getElementById(ROOT_ID);
        if (root) applyGlassCustomStyle(root);
      } else if (e.target.id === 'nnpr-ufo-blur') {
        const v = Number(e.target.value) || 16;
        state.store.glassBlur = v;
        const lbl = panel.querySelector('#nnpr-ufo-blur-val');
        if (lbl) lbl.textContent = `${v}px`;
        saveStore();
        pushAppearanceToShared(true);
        const root = DOC.getElementById(ROOT_ID);
        if (root) applyGlassCustomStyle(root);
      }
    });
    panel.addEventListener('click', (e) => {
      if (e.target === panel) { panel.remove(); return; }
      const b = e.target.closest('[data-ufo]');
      if (!b) return;
      const act = b.dataset.ufo;
      if (act === 'close') panel.remove();
      else if (act === 'open') { panel.remove(); openSuitePluginById(b.dataset.id); }
      else if (act === 'pin') { saveSharedUfoConfig({ quickTarget: b.dataset.id }); panel.remove(); toggleSharedUfoPanel(false); }
      else if (act === 'theme') {
        state.store.theme = b.dataset.val;
        saveStore();
        pushAppearanceToShared(true);
        if (state.isOpen) renderModalContent(true);
        panel.remove();
        toggleSharedUfoPanel(false);
      } else if (act === 'fab-style') {
        saveSharedUfoConfig({ fabStyle: b.dataset.val === 'strip' ? 'strip' : 'ufo' });
        syncSharedUfoFab();
        panel.remove();
        toggleSharedUfoPanel(false);
      } else if (act === 'set-mode') {
        const nextMode = b.dataset.val || 'menu';
        saveSharedUfoConfig({ clickMode: nextMode });
        panel.remove();
        if (nextMode === 'mini') renderSharedUfoMiniMenu(DOC.getElementById(SHARED_UFO_FAB_ID));
        else toggleSharedUfoPanel(false);
      } else if (act === 'scene-mgr') {
        panel.remove();
        openSceneManagerModal();
      } else if (act === 'scene-apply') {
        const sc = (getSharedScenesStore().scenes || []).find((x) => x.id === b.dataset.id);
        panel.remove();
        if (sc) applySharedSceneCard(sc);
      } else if (act === 'suite-export') {
        panel.remove();
        exportSuiteBundleV2();
      } else if (act === 'suite-import') {
        panel.remove();
        triggerSuiteBundleImportPicker();
      }
    });
    (DOC.documentElement || DOC.body).appendChild(panel);
  }

  function syncSharedUfoFab() {
    const cfg = getSharedUfoConfig();
    const existing = DOC.getElementById(SHARED_UFO_FAB_ID);
    const singleFab = DOC.getElementById(FLOAT_BTN_ID);
    if (singleFab) {
      singleFab.style.display = cfg.enabled && cfg.hideSingleFabs ? 'none' : '';
    }
    if (!cfg.enabled) {
      if (existing && (!existing.dataset.owner || existing.dataset.owner === UFO_OWNER_ID)) existing.remove();
      const existingPanel = DOC.getElementById(SHARED_UFO_PANEL_ID);
      if (existingPanel && (!existingPanel.dataset.owner || existingPanel.dataset.owner === UFO_OWNER_ID)) existingPanel.remove();
      closeSharedUfoMiniMenu();
      return;
    }
    // 非 owner 插件严禁覆写别的插件挂载的飞船
    if (existing && existing.dataset.owner && existing.dataset.owner !== UFO_OWNER_ID) {
      return;
    }
    ensureUfoIsolatedStyle();
    let fab = existing;
    if (!fab) {
      fab = DOC.createElement('button');
      fab.id = SHARED_UFO_FAB_ID;
      fab.dataset.owner = UFO_OWNER_ID;
      fab.type = 'button';
      fab.textContent = '🛸';
      fab.setAttribute('aria-label', '宁宁外星飞船总控舱');
      const baseTransition = 'opacity 0.25s, transform 0.2s';
      fab.style.cssText = `position:fixed;z-index:2147482998;border-radius:50%;border:1px solid rgba(255,255,255,0.28);background:rgba(30,36,56,0.78);backdrop-filter:blur(10px);box-shadow:0 6px 20px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;transition:${baseTransition};`;
      let dragging = false;
      let moved = false;
      let startX = 0, startY = 0, startLeft = 0, startTop = 220, lastX = 0;
      let lpTimer = null;
      let suppressClickUntil = 0;
      let lastTouchTime = 0;
      const clearLp = () => { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } };
      const getPoint = (e) => (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
      const detachWinDragListeners = () => {
        WIN.removeEventListener('touchmove', onDragMove);
        WIN.removeEventListener('touchend', onDragEnd);
        WIN.removeEventListener('touchcancel', onDragEnd);
        WIN.removeEventListener('mousemove', onDragMove);
        WIN.removeEventListener('mouseup', onDragEnd);
      };
      const onDragMove = (e) => {
        if (!dragging) return;
        const pt = getPoint(e);
        if (!pt) return;
        const dx = pt.clientX - startX;
        const dy = pt.clientY - startY;
        lastX = pt.clientX;
        if (!moved && (Math.abs(dx) > 14 || Math.abs(dy) > 14)) {
          moved = true;
          clearLp();
        }
        if (moved) {
          if (e.cancelable) e.preventDefault();
          const curSz = Math.max(36, Math.min(60, Number(getSharedUfoConfig().size) || 46));
          const maxLeft = Math.max(0, (WIN.innerWidth || 390) - curSz);
          const maxTop = Math.max(40, (WIN.innerHeight || 700) - curSz - 20);
          const nextLeft = Math.min(maxLeft, Math.max(0, startLeft + dx));
          const nextTop = Math.min(maxTop, Math.max(20, startTop + dy));
          fab.style.transition = 'none';
          fab.style.right = 'auto';
          fab.style.left = `${nextLeft}px`;
          fab.style.top = `${nextTop}px`;
          fab.style.transform = 'translateX(0)';
        }
      };
      const onDragEnd = (e) => {
        detachWinDragListeners();
        if (!dragging) { clearLp(); return; }
        dragging = false;
        clearLp();
        fab.style.transition = baseTransition;
        if (moved) {
          suppressClickUntil = Date.now() + 450;
          const pt = getPoint(e);
          const curSz = Math.max(36, Math.min(60, Number(getSharedUfoConfig().size) || 46));
          const curLeft = parseFloat(fab.style.left);
          const centerX = Number.isFinite(curLeft) ? curLeft + curSz / 2 : (pt && pt.clientX !== undefined ? pt.clientX : lastX);
          const mid = (WIN.innerWidth || 390) / 2;
          const side = centerX < mid ? 'left' : 'right';
          const top = parseFloat(fab.style.top) || startTop;
          saveSharedUfoConfig({ side, top: Math.round(top) });
        }
        syncSharedUfoFab();
      };
      const startDrag = (e, isTouch) => {
        const pt = getPoint(e);
        if (!pt) return;
        detachWinDragListeners();
        dragging = true;
        moved = false;
        startX = pt.clientX;
        startY = pt.clientY;
        lastX = pt.clientX;
        const rect = fab.getBoundingClientRect();
        startLeft = rect.left;
        startTop = rect.top;
        if (fab._stripIdleTimer) { clearTimeout(fab._stripIdleTimer); fab._stripIdleTimer = null; }
        fab.classList.remove('nnpr-ufo-strip-idle');
        fab.style.opacity = '1';
        fab.style.transform = 'translateX(0)';
        clearLp();
        lpTimer = setTimeout(() => {
          if (!moved && dragging) {
            suppressClickUntil = Date.now() + 450;
            dragging = false;
            detachWinDragListeners();
            fab.style.transition = baseTransition;
            toggleSharedUfoPanel(false);
          }
        }, 450);
        if (isTouch) {
          WIN.addEventListener('touchmove', onDragMove, { passive: false });
          WIN.addEventListener('touchend', onDragEnd, { passive: true });
          WIN.addEventListener('touchcancel', onDragEnd, { passive: true });
        } else {
          WIN.addEventListener('mousemove', onDragMove);
          WIN.addEventListener('mouseup', onDragEnd);
        }
      };
      fab.addEventListener('touchstart', (e) => {
        lastTouchTime = Date.now();
        startDrag(e, true);
      }, { passive: true });
      fab.addEventListener('mousedown', (e) => {
        if (Date.now() - lastTouchTime < 700) return;
        if (e.button !== 0) return;
        startDrag(e, false);
      });
      fab.addEventListener('contextmenu', (e) => e.preventDefault());
      fab.addEventListener('click', (e) => {
        if (Date.now() < suppressClickUntil) { e.preventDefault(); e.stopPropagation(); return; }
        const c = getSharedUfoConfig();
        if (c.clickMode === 'quick') openSuitePluginById(c.quickTarget || 'nnwb');
        else if (c.clickMode === 'mini') renderSharedUfoMiniMenu(fab);
        else toggleSharedUfoPanel(false);
      });
      DOC.body.appendChild(fab);
    }
    const sz = Math.max(36, Math.min(60, Number(cfg.size) || 46));
    const tuckPx = Math.round((sz * Math.max(0, Math.min(80, Number(cfg.tuckDepth) || 50))) / 100 * 0.6);
    if (fab._stripIdleTimer) { clearTimeout(fab._stripIdleTimer); fab._stripIdleTimer = null; }
    fab.classList.remove('nnpr-ufo-strip-idle');
    fab.dataset.fabStyle = cfg.fabStyle || 'ufo';
    fab.style.width = `${sz}px`;
    fab.style.height = `${sz}px`;
    fab.style.fontSize = `${Math.round(sz * 0.48)}px`;
    fab.style.top = `${Math.max(20, Math.min((WIN.innerHeight || 700) - sz - 20, Number(cfg.top) || 220))}px`;
    if (cfg.side === 'left') {
      fab.style.left = '0px';
      fab.style.right = 'auto';
      fab.style.transform = cfg.fabStyle === 'strip' ? 'translateX(0)' : `translateX(-${tuckPx}px)`;
    } else {
      fab.style.right = '0px';
      fab.style.left = 'auto';
      fab.style.transform = cfg.fabStyle === 'strip' ? 'translateX(0)' : `translateX(${tuckPx}px)`;
    }
    fab.style.opacity = String(Math.max(0.15, Math.min(1, (Number(cfg.idleOpacity) || 38) / 100)));
    if (cfg.fabStyle === 'strip') {
      fab._stripIdleTimer = setTimeout(() => {
        if (getSharedUfoConfig().fabStyle === 'strip') {
          fab.classList.add('nnpr-ufo-strip-idle');
        }
      }, 2500);
    }
  }
  const SHARED_SUITE_EVENT = 'ning:shared-suite-changed';

  function readSharedJson(key) {
    try {
      const raw = WIN.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeSharedJson(key, data) {
    try {
      WIN.localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  function broadcastSuiteSync(section) {
    try {
      WIN.dispatchEvent(
        new CustomEvent(SHARED_SUITE_EVENT, {
          detail: { source: SUITE_PLUGIN_ID, section, ts: Date.now() },
        })
      );
    } catch {
      // ignore
    }
  }

  // 1) 共享副 API 池（无损合并，绑定隔离的 aiApiStore）
  function mergeApiLists(localList, sharedList) {
    const map = new Map();
    const put = (item) => {
      if (!item || !item.baseUrl || !item.model) return;
      const key = item.id || `${item.baseUrl}||${item.model}`;
      const existing = map.get(key);
      if (!existing || Number(item.updatedAt || 0) >= Number(existing.updatedAt || 0)) {
        map.set(key, {
          id: String(item.id || `api_${Date.now()}`),
          name: String(item.name || item.model || '未命名副 API'),
          baseUrl: String(item.baseUrl || ''),
          apiKey: String(item.apiKey || ''),
          model: String(item.model || ''),
          temperature: item.temperature !== undefined ? String(item.temperature) : '0.7',
          maxTokens: item.maxTokens !== undefined ? String(item.maxTokens) : '4096',
          updatedAt: Number(item.updatedAt || Date.now()),
        });
      }
    };
    (Array.isArray(sharedList) ? sharedList : []).forEach(put);
    (Array.isArray(localList) ? localList : []).forEach(put);
    return Array.from(map.values());
  }

  function mergeDeletedTombstones(localDel, sharedDel) {
    const out = {};
    const now = Date.now();
    const keep = (src) => {
      if (!src || typeof src !== 'object') return;
      for (const [id, ts] of Object.entries(src)) {
        const n = Number(ts || 0);
        if (n > 0 && now - n < 30 * 24 * 3600 * 1000 && (!out[id] || n > out[id])) out[id] = n;
      }
    };
    keep(sharedDel);
    keep(localDel);
    return out;
  }

  function pushApisToShared(broadcast = true) {
    if (!state.store.syncSharedApis) return;
    const prev = readSharedJson(SHARED_APIS_KEY);
    const mergedDel = mergeDeletedTombstones(aiApiStore.deletedIds, prev?.deletedIds);
    aiApiStore.deletedIds = mergedDel;
    writeSharedJson(SHARED_APIS_KEY, {
      version: 1,
      source: SUITE_PLUGIN_ID,
      updatedAt: Date.now(),
      activeCustomApiId: aiApiStore.activeCustomApiId || '',
      deletedIds: mergedDel,
      apis: (aiApiStore.customApis || []).map((a) => ({ ...a, updatedAt: a.updatedAt || Date.now() })),
    });
    if (broadcast) broadcastSuiteSync('apis');
  }

  function pullApisFromShared(mergeLocal = false) {
    if (!state.store.syncSharedApis) return false;
    const shared = readSharedJson(SHARED_APIS_KEY);
    if (!shared || !Array.isArray(shared.apis)) {
      if (mergeLocal && aiApiStore.customApis.length > 0) pushApisToShared(false);
      return false;
    }
    const mergedDel = mergeDeletedTombstones(aiApiStore.deletedIds, shared.deletedIds);
    aiApiStore.deletedIds = mergedDel;
    const rawMerged = mergeLocal
      ? mergeApiLists(aiApiStore.customApis, shared.apis)
      : mergeApiLists([], shared.apis);
    aiApiStore.customApis = rawMerged.filter((a) => !(mergedDel[a.id] && Number(mergedDel[a.id]) >= Number(a.updatedAt || 0)));
    if (shared.activeCustomApiId && aiApiStore.customApis.some((a) => a.id === shared.activeCustomApiId)) {
      aiApiStore.activeCustomApiId = shared.activeCustomApiId;
    } else if (!aiApiStore.customApis.some((a) => a.id === aiApiStore.activeCustomApiId)) {
      aiApiStore.activeCustomApiId = aiApiStore.customApis[0]?.id || '';
      if (!aiApiStore.activeCustomApiId) aiApiStore.apiMode = 'main';
    }
    saveAiApiStore(false);
    if (mergeLocal && aiApiStore.customApis.length > shared.apis.length) {
      pushApisToShared(false);
    }
    return true;
  }

  // 2) 共享外观与自定义 CSS 皮肤（自动换算 glassOpacity 百分比 ↔ 小数 与 customCssSlots ↔ customCssSkins）
  function pushAppearanceToShared(broadcast = true) {
    if (!state.store.syncSharedAppearance) return;
    const opDec = +(Math.max(15, Math.min(85, Number(state.store.glassOpacity ?? 38))) / 100).toFixed(2);
    writeSharedJson(SHARED_APPEARANCE_KEY, {
      version: 1,
      source: SUITE_PLUGIN_ID,
      updatedAt: Date.now(),
      theme: state.store.theme,
      glassOpacity: opDec,
      glassBlur: Math.max(4, Math.min(32, Number(state.store.glassBlur ?? 20))),
      fontSize: Math.max(12, Math.min(18, Number(state.store.fontSize ?? 13))),
      customCss: state.store.customCss || '',
      customCssSkins: Array.isArray(state.store.customCssSlots)
        ? state.store.customCssSlots.map((s) => ({
            id: String(s.id || ''),
            name: String(s.name || '未命名皮肤'),
            css: String(s.css || ''),
            updatedAt: Number(s.updatedAt || Date.now()),
          }))
        : [],
    });
    if (broadcast) broadcastSuiteSync('appearance');
  }

  function pullAppearanceFromShared(initial = false) {
    if (!state.store.syncSharedAppearance) return false;
    const shared = readSharedJson(SHARED_APPEARANCE_KEY);
    if (!shared || typeof shared !== 'object') {
      if (initial) pushAppearanceToShared(false);
      return false;
    }
    if (shared.theme && ALL_THEMES.includes(shared.theme)) state.store.theme = shared.theme;
    if (Number.isFinite(Number(shared.glassOpacity))) {
      const rawOp = Number(shared.glassOpacity);
      const pct = rawOp <= 1 ? Math.round(rawOp * 100) : Math.round(rawOp);
      state.store.glassOpacity = Math.max(15, Math.min(85, pct));
    }
    if (Number.isFinite(Number(shared.glassBlur))) {
      state.store.glassBlur = Math.max(4, Math.min(32, Math.round(Number(shared.glassBlur))));
    }
    if (Number.isFinite(Number(shared.fontSize))) {
      state.store.fontSize = Math.max(12, Math.min(18, Math.round(Number(shared.fontSize))));
    }
    if (typeof shared.customCss === 'string' && (!initial || shared.customCss.trim())) {
      state.store.customCss = shared.customCss.slice(0, 80000);
    }
    if (Array.isArray(shared.customCssSkins)) {
      state.store.customCssSlots = shared.customCssSkins
        .filter((x) => x && typeof x === 'object' && typeof x.name === 'string')
        .slice(0, 20)
        .map((x) => ({
          id: String(x.id || 'css_' + Math.random().toString(36).slice(2, 8)),
          name: String(x.name).slice(0, 60),
          css: typeof x.css === 'string' ? x.css.slice(0, 80000) : '',
          updatedAt: Number(x.updatedAt || Date.now()),
        }));
    }
    saveStore();
    return true;
  }

  // 3) 共享负面禁词库（读取人设工坊等维护的禁词补丁库，供八股体检与 AI 改写联动）
  function pullBannedFromShared() {
    if (!state.store.syncSharedBanned) {
      state.sharedBannedSets = [];
      state.sharedActiveBannedSetId = '';
      return false;
    }
    const shared = readSharedJson(SHARED_BANNED_KEY);
    if (!shared || !Array.isArray(shared.bannedSets)) {
      state.sharedBannedSets = [];
      state.sharedActiveBannedSetId = '';
      return false;
    }
    state.sharedBannedSets = shared.bannedSets
      .filter((x) => x && typeof x === 'object')
      .map((x) => ({
        id: String(x.id || ''),
        name: String(x.name || '未命名禁词集'),
        words: String(x.words || ''),
      }));
    state.sharedActiveBannedSetId = String(shared.activeBannedSetId || state.sharedBannedSets[0]?.id || '');
    return true;
  }

  function getActiveSharedBannedWords() {
    if (!state.store.syncSharedBanned || !state.sharedBannedSets.length) return '';
    const act =
      state.sharedBannedSets.find((s) => s.id === state.sharedActiveBannedSetId) || state.sharedBannedSets[0];
    return act ? String(act.words || '') : '';
  }

  // 4) 悬浮球防重叠自动错开（同侧间距 >= 56px）
  function readFabSlots() {
    const slots = readSharedJson(SHARED_FAB_SLOTS_KEY) || {};
    const now = Date.now();
    const out = {};
    Object.keys(slots).forEach((pid) => {
      if (slots[pid] && now - Number(slots[pid].updatedAt || 0) < 24 * 3600 * 1000) {
        out[pid] = slots[pid];
      }
    });
    return out;
  }

  function resolveStaggeredFabTop(side, desiredTop, size) {
    const vh = WIN.innerHeight || DOC.documentElement.clientHeight || 700;
    const maxTop = Math.max(40, vh - size - 12);
    const top = Math.min(Math.max(12, Number(desiredTop) || 174), maxTop);
    if (!state.store.syncFabAutoStagger) return top;
    const slots = readFabSlots();
    const others = Object.keys(slots)
      .filter((pid) => pid !== SUITE_PLUGIN_ID && slots[pid].side === side)
      .map((pid) => slots[pid]);
    const minGap = Math.max(56, size + 12);
    const hit = (y) => others.some((o) => Math.abs(y - Number(o.top || 0)) < minGap);
    if (!hit(top)) return top;
    for (let s = 1; s <= 12; s++) {
      if (top + s * minGap <= maxTop && !hit(top + s * minGap)) return Math.round(top + s * minGap);
      if (top - s * minGap >= 12 && !hit(top - s * minGap)) return Math.round(top - s * minGap);
    }
    return top;
  }

  function registerFabSlot(side, top, size) {
    const slots = readFabSlots();
    const prev = slots[SUITE_PLUGIN_ID];
    const nextTop = Math.round(top);
    const nextSize = Math.round(size);
    const changed = !prev || prev.side !== side || prev.top !== nextTop || prev.size !== nextSize;
    if (!changed) return;
    slots[SUITE_PLUGIN_ID] = { side, top: nextTop, size: nextSize, updatedAt: Date.now() };
    writeSharedJson(SHARED_FAB_SLOTS_KEY, slots);
    broadcastSuiteSync('fab');
  }

  function unregisterFabSlot() {
    const slots = readFabSlots();
    if (slots[SUITE_PLUGIN_ID]) {
      delete slots[SUITE_PLUGIN_ID];
      writeSharedJson(SHARED_FAB_SLOTS_KEY, slots);
      broadcastSuiteSync('fab');
    }
  }

  function syncAllFromSharedHub(isInitial = false) {
    pullApisFromShared(isInitial);
    pullAppearanceFromShared(isInitial);
    pullBannedFromShared();
  }

  // ===== 🩺 零 Token 本地即时八股/套话体检 =====
  const BAGU_SCAN_RULES = [
    {
      cat: '1. 伪精确数字、时间流水账与半切分',
      patterns: [
        { label: '半个/半张/半边/半截/半句/半口气', re: /半[个张边截句口]/g },
        { label: '无意义精确计数（两步/三寸/两秒/两本书等）', re: /(?:两步|三步|三寸|十米|一臂|两秒|三秒|两本书|三张纸|两摞|数了两下|三根头发|两枚硬币|两个杯子|敲了两下门|看了三次手机)/g },
        { label: '时间数字直给（X天后/X分钟后/X个月来）', re: /[一二两三四五六七八九十\d]+(?:秒|分钟|小时|天|周|个月|年)(?:后|之后|前|之前|来|过后)/g },
      ],
    },
    {
      cat: '2. 坐标测量与短位移几何拆解',
      patterns: [
        { label: '精确坐标测量词', re: /(?:交界处|边缘处|正中央|三分之一处|偏左|偏右|靠里|靠外|内侧|外侧|上沿|下沿)/g },
        { label: '短位移几何拆解', re: /(?:越过拼合处|推过中线|从左侧滑过|从右侧滑过|越过空隙|沿着缝隙)/g },
      ],
    },
    {
      cat: '3. 书面动词、X了X轻动词与高频水词',
      patterns: [
        { label: '书面翻译腔动词', re: /(?:迈步|迈开步伐|行进|踱步|前行|启程|疾行|挪步)/g },
        { label: '“X了X”轻动词', re: /([偏抬挑顿笑看想靠指抿眨皱扯勾])了\1/g },
        { label: '“往……上一X”框架', re: /往[^，。！？\n]{1,6}上一[靠躺坐摔倒]/g },
        { label: '无叙事功能高频水词', re: /(?:掌心|石子|少许|微不可察|极细微|几乎看不出一丝|稍纵即逝|掠过一丝|泛起涟漪|漾开|漫上|浮起|无人察觉)/g },
      ],
    },
    {
      cat: '4. 表情与身体流水线套话',
      patterns: [
        { label: '机械表情/身体套话', re: /(?:勾起一抹弧度|笑意不达眼底|笑意浮现在唇角|漫上眉梢|眼底暗光流转|喉结滚动|青筋暴起|下颌线绷紧|指节泛白|揉进骨血|手抖到拿不住|眼前发黑)/g },
      ],
    },
    {
      cat: '5. 空洞副词与无因果背景音',
      patterns: [
        { label: '水字数副词/句式', re: /(?:微微|轻轻|缓缓|淡淡|薄薄|不动声色|若无其事|难以捉摸|比平时柔和)/g },
        { label: '无因果背景音填充', re: /(?:刮蹭声|摩擦声|碰撞声|在空气中散开|在空气中回荡|笔帽扣上|书页翻动)/g },
      ],
    },
    {
      cat: '6. 旁白越位、过往对比与脑内判决书',
      patterns: [
        { label: '“不是……而是/是”句式', re: /不是[^。！？\n]{1,18}[，,、]?\s*而是|不是[^。！？\n]{1,18}[，,、]\s*是/g },
        { label: '言行反差/情绪直给/过往对比', re: /(?:嘴上.{0,8}身体却|说着.{0,8}手却|话虽这么说.{0,6}身体|本以为.{0,12}却没想到|与其说.{0,12}不如说|那一刻.{0,4}终于明白|说不清的情绪|五味杂陈|这[几多一二三四五六七八九十\d]+年来.{0,6}从不|活了这么多年第一次|从来没人让我|以前我觉得.{0,14}现在我才明白)/g },
        { label: '脑内判决书词', re: /(?:论证|裁决|定论|权衡|审判|逻辑推演|宣判结果)/g },
      ],
    },
    {
      cat: '7. 防宝宝化、刻意邀功与标点堆砌',
      patterns: [
        { label: '宝宝化/幼化词', re: /(?:小肉丸|小爪子|软乎乎|小肚子|圆滚滚|粉嘟嘟|炸毛的猫|受惊的兔子|鼓腮帮|嘟嘴|哼唧|奶声奶气|软糯糯|想揉|想捏|想揣兜里|娇憨|惹人怜|招人疼)/g },
        { label: '刻意邀功/排除式描述', re: /(?:记得你忌口|知道你怕冷|你还没开口就已经|我比你更清楚|我一直记得|没有放香菜|没加珍珠)/g },
      ],
    },
  ];

  function parseBannedWordsList(raw) {
    return Array.from(
      new Set(
        String(raw || '')
          .split(/[\n,，、;；|]+/)
          .map((s) => s.trim())
          .filter((s) => s.length >= 2 && s.length <= 24)
      )
    );
  }

  function scanBaguCliches(text, extraBannedRaw = '') {
    const str = String(text || '');
    if (!str.trim()) return { totalHits: 0, groups: [], summaryText: '' };
    const groups = [];
    let totalHits = 0;

    for (const rule of BAGU_SCAN_RULES) {
      const items = [];
      for (const p of rule.patterns) {
        const matches = Array.from(str.matchAll(p.re));
        if (!matches.length) continue;
        const uniqTerms = Array.from(new Set(matches.map((m) => m[0]))).slice(0, 8);
        items.push({ label: p.label, count: matches.length, samples: uniqTerms });
        totalHits += matches.length;
      }
      if (items.length) groups.push({ cat: rule.cat, items });
    }

    const punctItems = [];
    const dashCount = (str.match(/——/g) || []).length;
    if (dashCount >= 2) {
      punctItems.push({ label: '破折号（——）偏多', count: dashCount, samples: [`共 ${dashCount} 处 ——`] });
      totalHits += dashCount;
    }
    const ellipCount = (str.match(/……|\.{3,}/g) || []).length;
    if (ellipCount >= 4) {
      punctItems.push({ label: '省略号（……）偏多', count: ellipCount, samples: [`共 ${ellipCount} 处 ……`] });
      totalHits += ellipCount;
    }
    const exclCount = (str.match(/[！!]/g) || []).length;
    if (exclCount >= 6) {
      punctItems.push({ label: '感叹号（！）偏多', count: exclCount, samples: [`共 ${exclCount} 处 ！`] });
      totalHits += exclCount;
    }
    if (punctItems.length) {
      const g7 = groups.find((g) => g.cat.startsWith('7.'));
      if (g7) g7.items.push(...punctItems);
      else groups.push({ cat: '7. 防宝宝化、刻意邀功与标点堆砌', items: punctItems });
    }

    const bannedList = parseBannedWordsList(extraBannedRaw || getActiveSharedBannedWords());
    if (bannedList.length) {
      const alreadySeen = new Set(groups.flatMap((g) => g.items.flatMap((it) => it.samples)));
      const extraHits = bannedList.filter((w) => str.includes(w) && !alreadySeen.has(w));
      if (extraHits.length) {
        groups.push({
          cat: '8. 全家桶共享禁词库额外命中',
          items: [{ label: '共享禁词命中', count: extraHits.length, samples: extraHits.slice(0, 12) }],
        });
        totalHits += extraHits.length;
      }
    }

    const summaryText = groups
      .map(
        (g) =>
          `【${g.cat}】\n` +
          g.items.map((it) => `- ${it.label}（${it.count}处）：${it.samples.join('、')}`).join('\n')
      )
      .join('\n\n');

    return { totalHits, groups, summaryText };
  }

  // ===== 🧶 线团：预设调教多会话对话助手（纯本地存储，绝不泄露 API Key） =====
  function createXiantuanSession(title = '', presetName = '') {
    const id = 'xt_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    return {
      id,
      title: title || (presetName ? `${presetName} · 新对话` : '新调教对话'),
      presetName: presetName || '',
      updatedAt: Date.now(),
      summary: '',
      messages: [],
    };
  }

  function loadXiantuanStore() {
    try {
      const raw = WIN.localStorage.getItem(XT_SESSIONS_KEY);
      if (!raw) {
        const s0 = createXiantuanSession('默认调教对话', '');
        return { activeId: s0.id, sessions: [s0] };
      }
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed?.sessions)
        ? parsed.sessions
            .filter((s) => s && typeof s === 'object' && s.id)
            .slice(0, 30)
            .map((s) => ({
              id: String(s.id),
              title: String(s.title || '未命名对话').slice(0, 60),
              presetName: String(s.presetName || ''),
              updatedAt: Number(s.updatedAt || Date.now()),
              summary: typeof s.summary === 'string' ? s.summary.slice(0, 6000) : '',
              messages: Array.isArray(s.messages)
                ? s.messages
                    .filter((m) => m && (m.role === 'user' || m.role === 'assistant'))
                    .slice(-80)
                    .map((m) => ({
                      id: String(m.id || 'm_' + Math.random().toString(36).slice(2, 8)),
                      role: m.role === 'user' ? 'user' : 'assistant',
                      content: String(m.content || ''),
                      pinned: Boolean(m.pinned),
                      ts: Number(m.ts || Date.now()),
                    }))
                : [],
            }))
        : [];
      if (!list.length) {
        const s0 = createXiantuanSession('默认调教对话', '');
        return { activeId: s0.id, sessions: [s0] };
      }
      const activeId = list.some((s) => s.id === parsed.activeId) ? parsed.activeId : list[0].id;
      return { activeId, sessions: list };
    } catch {
      const s0 = createXiantuanSession('默认调教对话', '');
      return { activeId: s0.id, sessions: [s0] };
    }
  }

  let xtStore = loadXiantuanStore();

  function saveXiantuanStore() {
    try {
      xtStore.sessions = (xtStore.sessions || []).slice(0, 30);
      WIN.localStorage.setItem(XT_SESSIONS_KEY, JSON.stringify(xtStore));
    } catch {
      notify('线团对话保存失败：浏览器存储空间不足', 'warning');
    }
  }

  function getActiveXiantuanSession() {
    let sess = (xtStore.sessions || []).find((s) => s.id === xtStore.activeId);
    if (!sess) {
      sess = createXiantuanSession('', state.currentPreset || '');
      xtStore.sessions = [sess, ...(xtStore.sessions || [])];
      xtStore.activeId = sess.id;
      saveXiantuanStore();
    }
    return sess;
  }

  function getXiantuanAttachedPrompts() {
    const mode = state.xtCtxMode || (state.xtUseAllEnabled ? 'enabled' : 'map');
    if (mode === 'map') return [];
    if (mode === 'enabled') {
      return state.prompts.filter((p) => !isPlaceholderPrompt(p) && p.enabled && String(p.content || '').trim());
    }
    if (mode === 'all') {
      return state.prompts.filter((p) => !isPlaceholderPrompt(p) && String(p.content || '').trim());
    }
    // 'manual' / 'selected'
    return state.prompts.filter((p) => !isPlaceholderPrompt(p) && state.xtAttachIds.has(getPromptId(p)));
  }

  function getXiantuanWindowMessages(sess) {
    const msgs = Array.isArray(sess?.messages) ? sess.messages : [];
    const pinnedSet = new Set(msgs.filter((m) => m.pinned).map((m) => m.id));
    const recentUnpinnedIds = new Set(
      msgs
        .filter((m) => !m.pinned)
        .slice(-10)
        .map((m) => m.id)
    );
    return msgs.filter((m) => pinnedSet.has(m.id) || recentUnpinnedIds.has(m.id));
  }

  function estimateXiantuanContextTokens(sess) {
    const attached = getXiantuanAttachedPrompts();
    const dirMap = buildPresetDirectoryMapText();
    let total = 280 + (dirMap ? estimateTokens(dirMap) : 0);
    if (sess?.summary) total += estimateTokens(sess.summary);
    for (const p of attached) total += estimateTokens(p.content || '') + 16;
    for (const m of getXiantuanWindowMessages(sess)) total += estimateTokens(m.content || '') + 8;
    if (state.xtInput) total += estimateTokens(state.xtInput);
    return total;
  }

  function splitXiantuanMessageParts(content) {
    const raw = String(content || '');
    const re = /===PROMPT_START===([\s\S]*?)===PROMPT_END===/g;
    const parts = [];
    let lastIdx = 0;
    let m;
    let cardIdx = 0;
    while ((m = re.exec(raw)) !== null) {
      if (m.index > lastIdx) {
        const prose = raw.slice(lastIdx, m.index).trim();
        if (prose) parts.push({ type: 'text', text: prose });
      }
      const parsed = parseAiGeneratedPromptCards(m[0], { fallbackToRaw: false });
      if (parsed.length > 0) {
        parts.push({ type: 'card', card: parsed[0], cardIdx: cardIdx++ });
      } else {
        parts.push({ type: 'text', text: m[0] });
      }
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < raw.length) {
      const tail = raw.slice(lastIdx).trim();
      if (tail) parts.push({ type: 'text', text: tail });
    }
    if (!parts.length && raw.trim()) parts.push({ type: 'text', text: raw.trim() });
    return parts;
  }

  async function sendXiantuanMessage(overrideText = '') {
    if (state.xtIsStreaming) return;
    const sess = getActiveXiantuanSession();
    const text = String(overrideText || state.xtInput || '').trim();
    if (!text) {
      notify('先输入想和线团聊的内容吧', 'warning');
      return;
    }

    if (!overrideText) state.xtInput = '';
    const userMsg = {
      id: 'm_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
      role: 'user',
      content: text,
      pinned: false,
      ts: Date.now(),
    };
    sess.messages.push(userMsg);
    if (sess.messages.length === 1 && (sess.title.includes('新对话') || sess.title === '默认调教对话')) {
      sess.title = text.replace(/\s+/g, ' ').slice(0, 18) || sess.title;
    }
    sess.presetName = state.currentPreset || sess.presetName;
    sess.updatedAt = Date.now();
    saveXiantuanStore();

    await runXiantuanAssistantReply(sess);
  }

  async function runXiantuanAssistantReply(sess) {
    const attached = getXiantuanAttachedPrompts();
    const activeXtPresetPrompt = DEFAULT_XT_PROMPTS.find((x) => x.id === (state.xtPromptId || 'locator')) || DEFAULT_XT_PROMPTS[0];
    const dirMapText = buildPresetDirectoryMapText();
    const systemPrompt = `${activeXtPresetPrompt.sys}

你是「线团」，一位精通 SillyTavern 对话补全预设（Chat Completion Preset）排查、缝合与精修的贴心调教搭档。
你的回复风格：自然、直接、干货优先，不废话不堆砌套话；严禁改动模型采样参数（如 temperature / top_p）。

当用户问你“为什么酒馆回复翻车 / 哪条规则冲突 / 怎么改预设”时：
1. 先用简短清晰的要点定位原因或给出修改思路；
2. 每当你给出可以直接写回预设的新条目或修改后补丁时，请务必用下方标准块包裹（插件会自动把它折成一键写入的补丁卡片）：
===PROMPT_START===
NAME: <简短清晰的条目标题>
GROUP: <推荐归入的柏宝箱分组名，优先使用当前预设已有分组名；若无合适分组可建议新分组名；不需要分组可留空>
ROLE: <system 或 user 或 assistant>
POSITION: <relative 或 in_chat>
DEPTH: <整数，仅 in_chat 时生效，默认 4>
ORDER: <整数，仅 in_chat 时生效，默认 100>
ENABLED: <true 或 false>
CONTENT:
<完整可直接写入预设的正文>
===PROMPT_END===
如果只是纯讨论、诊断思路，不需要强行输出补丁块。`;

    const ctxParts = [];
    if (state.currentPreset) {
      ctxParts.push(`【当前正在调教的预设】${state.currentPreset}（共 ${state.prompts.length} 条，已启用 ${state.prompts.filter((p) => p.enabled).length} 条）`);
      const bbCached = state.baibaiGroupsCache[state.currentPreset];
      const bbNames = Array.isArray(bbCached?.groups) ? bbCached.groups.map((g) => g.name).filter(Boolean) : [];
      if (bbNames.length > 0) {
        ctxParts.push(`【当前预设已有柏宝箱分组清单】${bbNames.join(' / ')}`);
      }
    }
    if (dirMapText) {
      ctxParts.push(`【当前预设目录地图（#序号 | 柏宝箱分组 | 条目标题 | 角色/深度 | 开关）】\n${dirMapText}`);
    }
    if (attached.length > 0) {
      ctxParts.push(`【用户本次带入的预设条目（共 ${attached.length} 条）】\n${formatPromptsToTxt(attached)}`);
    }
    if (state.store.aiAttachSharedBanned && state.store.syncSharedBanned) {
      const sharedBanned = getActiveSharedBannedWords().trim();
      if (sharedBanned) {
        ctxParts.push(`【全家桶共享禁词/去 AI 味参考约束】\n${sharedBanned.slice(0, 1400)}`);
      }
    }
    if (sess.summary && sess.summary.trim()) {
      ctxParts.push(`【此前对话压缩备忘】\n${sess.summary.trim()}`);
    }

    const winMsgs = getXiantuanWindowMessages(sess);
    const convLines = winMsgs.map((m) => `${m.role === 'user' ? '【用户】' : '【线团】'}\n${m.content}`);
    const userPrompt = `${ctxParts.join('\n\n')}${ctxParts.length ? '\n\n' : ''}【多轮对话上下文】\n${convLines.join('\n\n')}\n\n请作为「线团」接着上面的对话自然回复用户最新一条消息：`;

    state.xtIsStreaming = true;
    state.xtStreamText = '';
    state.xtLastError = '';
    state.xtRetryStatus = '';
    renderModalContent(true);
    scrollXiantuanBottom();

    try {
      const reply = await callPresetStudioAi({
        systemPrompt,
        userPrompt,
        onChunk: (fullText) => {
          state.xtStreamText = fullText;
          const root = DOC.getElementById(ROOT_ID);
          const streamEl = root?.querySelector('#nnpr-xt-stream-bubble');
          if (streamEl) {
            streamEl.textContent = fullText;
            scrollXiantuanBottom();
          }
        },
        onRetry: (attempt, max) => {
          state.xtRetryStatus = `网络波动，正在自动重试 (${attempt}/${max})...`;
          renderModalContent(true);
        },
      });
      sess.messages.push({
        id: 'm_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
        role: 'assistant',
        content: String(reply || '').trim(),
        pinned: false,
        ts: Date.now(),
      });
      sess.updatedAt = Date.now();
      saveXiantuanStore();
    } catch (err) {
      if (err?.name !== 'AbortError') {
        state.xtLastError = err?.message || '线团回复失败';
        notify(`线团回复失败：${state.xtLastError}`, 'error');
      } else if (state.xtStreamText.trim()) {
        sess.messages.push({
          id: 'm_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
          role: 'assistant',
          content: state.xtStreamText.trim() + '\n\n（已手动停止）',
          pinned: false,
          ts: Date.now(),
        });
        saveXiantuanStore();
      }
    } finally {
      state.xtIsStreaming = false;
      state.xtStreamText = '';
      state.xtRetryStatus = '';
      renderModalContent(true);
      scrollXiantuanBottom();
    }
  }

  async function compressXiantuanHistory() {
    if (state.xtIsStreaming) return;
    const sess = getActiveXiantuanSession();
    const unpinned = sess.messages.filter((m) => !m.pinned);
    if (unpinned.length <= 4) {
      notify('当前未钉住的对话较少（≤ 4 条），暂不需要压缩', 'info');
      return;
    }
    const toCompress = unpinned.slice(0, unpinned.length - 4);
    const keepIds = new Set([...sess.messages.filter((m) => m.pinned).map((m) => m.id), ...unpinned.slice(-4).map((m) => m.id)]);
    state.xtIsStreaming = true;
    state.xtLastError = '';
    renderModalContent(true);
    try {
      const prompt = `${sess.summary ? `【已有备忘】\n${sess.summary}\n\n` : ''}【待压缩的早期对话】\n${toCompress
        .map((m) => `${m.role === 'user' ? '用户' : '线团'}：${m.content}`)
        .join('\n\n')}\n\n请把以上关于预设调教的结论、已定规则、待解决痛点和偏好，浓缩成 250 字以内的简明中文要点备忘（不要输出客套话）。`;
      const memo = await callPresetStudioAi({
        systemPrompt: '你是精准的对话备忘压缩助手，只输出简明要点，保留所有关键预设结论与规则约束。',
        userPrompt: prompt,
      });
      sess.summary = String(memo || '').trim();
      sess.messages = sess.messages.filter((m) => keepIds.has(m.id));
      sess.updatedAt = Date.now();
      saveXiantuanStore();
      notify('已压缩早期对话为备忘，释放了上下文 Token', 'success');
    } catch (err) {
      notify(`压缩失败：${err?.message || '未知错误'}`, 'error');
    } finally {
      state.xtIsStreaming = false;
      renderModalContent(true);
    }
  }

  function scrollXiantuanBottom() {
    setTimeout(() => {
      const el = DOC.getElementById(ROOT_ID)?.querySelector('#nnpr-xt-messages');
      if (el) el.scrollTop = el.scrollHeight;
    }, 20);
  }

  function openXiantuanAttachDrawer() {
    const old = DOC.getElementById('nnpr-xt-attach-submodal');
    if (old) old.remove();
    const host = DOC.getElementById(ROOT_ID) || DOC.body;
    let searchQ = '';
    const mask = DOC.createElement('div');
    mask.id = 'nnpr-xt-attach-submodal';
    mask.className = 'nnpr-submodal-mask';

    const renderInner = () => {
      const q = searchQ.trim().toLowerCase();
      const list = state.prompts.filter(
        (p) => !q || (p.name || '').toLowerCase().includes(q) || (p.content || '').toLowerCase().includes(q)
      );
      const attached = getXiantuanAttachedPrompts();
      const totalTok = attached.reduce((s, p) => s + estimateTokens(p.content || ''), 0);
      mask.innerHTML = `
        <div class="nnpr-submodal">
          <div class="nnpr-submodal-hd">
            <div>
              <strong>📎 选择带入给「线团」的预设条目</strong>
              <div class="nnpr-muted" id="nnpr-xta-count-line" style="margin-top:2px;">已选 <b>${attached.length}</b> 条 · 约 <b>${totalTok}</b> tokens</div>
            </div>
            <button type="button" class="nnpr-btn nnpr-btn-icon" data-xta-close="1">✕</button>
          </div>
          <div class="nnpr-submodal-bd" style="display:flex; flex-direction:column; gap:8px;">
            <div class="nnpr-toolbar">
              <button type="button" class="nnpr-btn nnpr-btn-sm ${state.xtUseAllEnabled ? 'nnpr-btn-primary' : ''}" data-xta-all-on="1">⚡ 自动带入全部已开 (${state.prompts.filter((p) => p.enabled && String(p.content || '').trim()).length})</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-xta-clear="1">🧹 清空</button>
            </div>
            <input type="text" class="nnpr-input" id="nnpr-xta-search" placeholder="搜索条目标题或正文..." value="${escapeHtml(searchQ)}" />
            <div id="nnpr-xta-list" data-scroll-key="xta-list" style="display:flex; flex-direction:column; gap:5px; max-height:46dvh; overflow-y:auto;">
              ${list
                .map((p) => {
                  const pid = getPromptId(p);
                  const checked = state.xtUseAllEnabled ? p.enabled && String(p.content || '').trim() : state.xtAttachIds.has(pid);
                  return `<label style="display:flex; align-items:center; gap:8px; padding:7px 9px; border-radius:10px; background:var(--nn-bg-soft); border:1px solid ${checked ? 'var(--nn-accent)' : 'var(--nn-border)'}; cursor:pointer; font-size:12.5px; flex-shrink:0;">
                    <input type="checkbox" data-xta-id="${escapeHtml(pid)}" ${checked ? 'checked' : ''} />
                    <span style="flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${p.enabled ? '🟢 ' : '⚪ '}${escapeHtml(p.name || pid)}</span>
                    <span class="nnpr-muted" style="font-size:11px; flex-shrink:0;">~${estimateTokens(p.content || '')}t</span>
                  </label>`;
                })
                .join('')}
            </div>
          </div>
          <div class="nnpr-submodal-ft">
            <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-xta-close="1">完成</button>
          </div>
        </div>
      `;
      const sInput = mask.querySelector('#nnpr-xta-search');
      if (sInput) {
        let xtaComposing = false;
        const applyXtaSearch = (val) => {
          searchQ = val;
          renderInner();
          const nextIn = mask.querySelector('#nnpr-xta-search');
          if (nextIn) {
            nextIn.focus();
            try { nextIn.setSelectionRange(searchQ.length, searchQ.length); } catch { /* ignore */ }
          }
        };
        sInput.addEventListener('compositionstart', () => { xtaComposing = true; });
        sInput.addEventListener('compositionend', (ev) => {
          xtaComposing = false;
          applyXtaSearch(ev.target.value);
        });
        sInput.addEventListener('input', (ev) => {
          searchQ = ev.target.value;
          if (!xtaComposing) applyXtaSearch(ev.target.value);
        });
      }
    };

    mask.addEventListener('click', (e) => {
      if (e.target === mask || e.target.closest('[data-xta-close]')) {
        mask.remove();
        renderModalContent(true);
      } else if (e.target.closest('[data-xta-all-on]')) {
        state.xtUseAllEnabled = !state.xtUseAllEnabled;
        if (state.xtUseAllEnabled) {
          state.xtCtxMode = 'enabled';
        } else {
          state.xtCtxMode = 'manual';
          state.xtAttachIds = new Set(state.prompts.filter((p) => p.enabled && String(p.content || '').trim()).map((p) => getPromptId(p)));
        }
        renderInner();
      } else if (e.target.closest('[data-xta-clear]')) {
        state.xtUseAllEnabled = false;
        state.xtAttachIds.clear();
        state.xtCtxMode = 'map';
        renderInner();
      }
    });
    mask.addEventListener('change', (e) => {
      const cb = e.target.closest('input[data-xta-id]');
      if (!cb) return;
      const pid = cb.dataset.xtaId;
      if (state.xtUseAllEnabled) {
        state.xtUseAllEnabled = false;
        state.xtAttachIds = new Set(state.prompts.filter((p) => p.enabled && String(p.content || '').trim()).map((p) => getPromptId(p)));
        const allBtn = mask.querySelector('[data-xta-all-on]');
        if (allBtn) allBtn.classList.remove('nnpr-btn-primary');
      }
      if (cb.checked) state.xtAttachIds.add(pid);
      else state.xtAttachIds.delete(pid);
      state.xtCtxMode = state.xtAttachIds.size > 0 ? 'manual' : 'map';
      // v2.2.0: 严格就地更新该项边框与顶部计数，绝不重绘列表 DOM
      const lbl = cb.closest('label');
      if (lbl) lbl.style.borderColor = cb.checked ? 'var(--nn-accent)' : 'var(--nn-border)';
      const cntEl = mask.querySelector('#nnpr-xta-count-line');
      if (cntEl) {
        const attached = getXiantuanAttachedPrompts();
        const totalTok = attached.reduce((s, p) => s + estimateTokens(p.content || ''), 0);
        cntEl.innerHTML = `已选 <b>${attached.length}</b> 条 · 约 <b>${totalTok}</b> tokens`;
      }
    });

    renderInner();
    host.appendChild(mask);
  }

  async function openXiantuanWritePatchModal(card) {
    if (!card || !state.currentPreset) {
      notify('请先打开一个目标预设后再写入补丁', 'warning');
      return;
    }
    const targetPreset = state.currentPreset;
    await preloadBaiBaiGroupsForPresets([targetPreset]);
    const old = DOC.getElementById('nnpr-xt-write-submodal');
    if (old) old.remove();
    const host = DOC.getElementById(ROOT_ID) || DOC.body;
    const bb = state.baibaiGroupsCache[targetPreset];
    const groups = Array.isArray(bb?.groups) ? bb.groups : [];
    const editablePrompts = state.prompts.filter((p) => !isPlaceholderPrompt(p));
    const exactMatch = editablePrompts.find(
      (p) => String(p.name || '').trim().toLowerCase() === String(card.name || '').trim().toLowerCase()
    );
    const firstCot = editablePrompts.find((p) => isCotPromptEntry(p));
    const defaultTargetPid = exactMatch ? getPromptId(exactMatch) : firstCot ? getPromptId(firstCot) : editablePrompts[0] ? getPromptId(editablePrompts[0]) : '';

    // 自动匹配推荐柏宝箱分组
    const sugGrp = String(card.suggestedGroup || '').trim();
    const matchedGrp = sugGrp
      ? groups.find((g) => String(g.name || '').trim().toLowerCase() === sugGrp.toLowerCase())
      : null;
    const initBbVal = matchedGrp ? `grp:${matchedGrp.id}` : sugGrp ? 'new' : '__none__';

    let curMode = 'keep_new';
    let curTargetPid = defaultTargetPid;
    let curTargetQuery = '';
    let curBbChoice = initBbVal;
    let xtwComposing = false;

    const mask = DOC.createElement('div');
    mask.id = 'nnpr-xt-write-submodal';
    mask.className = 'nnpr-submodal-mask';
    mask.innerHTML = `
      <div class="nnpr-submodal">
        <div class="nnpr-submodal-hd">
          <div>
            <strong>📥 将线团补丁写入「${escapeHtml(targetPreset)}」</strong>
            <div class="nnpr-muted" style="margin-top:2px;">自动保存修改前历史记录，绝不改动采样参数</div>
          </div>
          <button type="button" class="nnpr-btn nnpr-btn-icon" data-xtw-close="1">✕</button>
        </div>
        <div class="nnpr-submodal-bd" style="display:flex; flex-direction:column; gap:10px;">
          <div>
            <div class="nnpr-muted" style="margin-bottom:4px;">条目标题：</div>
            <input type="text" class="nnpr-input" id="nnpr-xtw-name" value="${escapeHtml(card.name || '')}" />
          </div>
          <div>
            <div class="nnpr-muted" style="margin-bottom:5px;">写入模式：</div>
            <div class="nnpr-pills" id="nnpr-xtw-mode-pills">
              <button type="button" class="nnpr-pill active" data-xtw-mode="keep_new">🆕 新建条目</button>
              <button type="button" class="nnpr-pill" data-xtw-mode="overwrite">♻️ 覆盖原条目</button>
              <button type="button" class="nnpr-pill" data-xtw-mode="append_cot">📎 追加到末尾</button>
            </div>
          </div>
          <div id="nnpr-xtw-target-wrap" style="display:none; flex-direction:column; gap:6px; padding:8px; border-radius:10px; background:var(--nn-bg-soft); border:1px solid var(--nn-border);">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <span class="nnpr-muted" style="font-size:11.5px;">🎯 选择目标原条目：</span>
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-xtw-diff="1">🔍 预览 Diff</button>
            </div>
            <input type="text" class="nnpr-input" id="nnpr-xtw-target-search" placeholder="搜索目标原条目标题..." value="" style="font-size:12.5px; padding:6px 8px;" />
            <div id="nnpr-xtw-target-list" style="display:flex; flex-direction:column; gap:5px; max-height:175px; overflow-y:auto;"></div>
          </div>
          <div id="nnpr-xtw-bb-wrap">
            <div class="nnpr-muted" style="margin-bottom:5px;">柏宝箱目标分组（一键点选）：</div>
            <div class="nnpr-pills" id="nnpr-xtw-bb-pills"></div>
            <input type="text" class="nnpr-input" id="nnpr-xtw-bb-new" placeholder="输入新建的柏宝箱分组名..." value="${escapeHtml(
              !matchedGrp ? sugGrp : ''
            )}" style="margin-top:6px; ${initBbVal === 'new' ? '' : 'display:none;'}" />
          </div>
          <div>
            <div class="nnpr-muted" style="margin-bottom:4px;">补丁正文预览（可微调）：</div>
            <textarea class="nnpr-textarea" id="nnpr-xtw-content" style="min-height:130px; font-size:12px;">${escapeHtml(card.content || '')}</textarea>
          </div>
        </div>
        <div class="nnpr-submodal-ft">
          <button type="button" class="nnpr-btn nnpr-btn-sm" data-xtw-close="1">取消</button>
          <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-xtw-confirm="1">✅ 确认写入预设</button>
        </div>
      </div>
    `;

    const targetWrap = mask.querySelector('#nnpr-xtw-target-wrap');
    const targetSearchIn = mask.querySelector('#nnpr-xtw-target-search');
    const targetListEl = mask.querySelector('#nnpr-xtw-target-list');
    const bbPillsEl = mask.querySelector('#nnpr-xtw-bb-pills');
    const bbNewIn = mask.querySelector('#nnpr-xtw-bb-new');

    const renderTargetList = () => {
      if (!targetListEl) return;
      const q = curTargetQuery.trim().toLowerCase();
      const filtered = editablePrompts.filter((p) => !q || String(p.name || getPromptId(p)).toLowerCase().includes(q));
      if (filtered.length === 0) {
        targetListEl.innerHTML = '<div class="nnpr-muted" style="padding:10px; text-align:center; font-size:12px; flex-shrink:0;">没有匹配的目标条目</div>';
        return;
      }
      targetListEl.innerHTML = filtered
        .map((p) => {
          const pid = getPromptId(p);
          const active = pid === curTargetPid;
          const cotMark = isCotPromptEntry(p) ? '🧠 ' : '';
          return `<button type="button" data-xtw-pick-pid="${escapeHtml(pid)}" style="flex-shrink:0; width:100%; text-align:left; display:flex; align-items:center; justify-content:space-between; gap:6px; padding:7px 9px; border-radius:9px; border:1px solid ${
            active ? 'var(--nn-accent)' : 'var(--nn-border)'
          }; background:${active ? 'rgba(110,150,255,0.18)' : 'var(--nn-card)'}; color:var(--nn-text); font-size:12px; cursor:pointer;">
            <span style="flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${cotMark}${escapeHtml(p.name || pid)}</span>
            <span style="flex-shrink:0; font-weight:700; color:${active ? 'var(--nn-accent)' : 'transparent'};">${active ? '✓' : '·'}</span>
          </button>`;
        })
        .join('');
    };

    const renderBbPills = () => {
      if (!bbPillsEl) return;
      const isModifyExisting = curMode === 'overwrite' || curMode === 'append_cot';
      const noneLabel = isModifyExisting ? '保持原分组' : '不指定（末尾）';
      const items = [
        ['__none__', noneLabel],
        ...groups.map((g) => [`grp:${g.id}`, `📁 ${g.name}`]),
        ['new', '➕ 新建分组'],
      ];
      bbPillsEl.innerHTML = items
        .map(
          ([v, lb]) =>
            `<button type="button" class="nnpr-pill ${curBbChoice === v ? 'active' : ''}" data-xtw-bb="${escapeHtml(v)}">${escapeHtml(lb)}</button>`
        )
        .join('');
      if (bbNewIn) bbNewIn.style.display = curBbChoice === 'new' ? '' : 'none';
    };

    let submitting = false;
    const syncModeUi = () => {
      const m = curMode || 'keep_new';
      const isModifyExisting = m === 'overwrite' || m === 'append_cot';
      mask.querySelectorAll('[data-xtw-mode]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.xtwMode === m);
      });
      if (targetWrap) targetWrap.style.display = isModifyExisting ? 'flex' : 'none';
      if (m === 'append_cot' && firstCot) {
        curTargetPid = getPromptId(firstCot);
      } else if (m === 'overwrite' && exactMatch) {
        curTargetPid = getPromptId(exactMatch);
      }
      if (isModifyExisting) {
        curBbChoice = '__none__';
      }
      renderTargetList();
      renderBbPills();
    };

    if (targetSearchIn) {
      targetSearchIn.addEventListener('compositionstart', () => {
        xtwComposing = true;
      });
      targetSearchIn.addEventListener('compositionend', (ev) => {
        xtwComposing = false;
        curTargetQuery = ev.target.value;
        renderTargetList();
      });
      targetSearchIn.addEventListener('input', (ev) => {
        curTargetQuery = ev.target.value;
        if (!xtwComposing) renderTargetList();
      });
    }
    renderTargetList();
    renderBbPills();

    mask.addEventListener('click', async (e) => {
      const modeBtn = e.target.closest('[data-xtw-mode]');
      if (modeBtn) {
        curMode = modeBtn.dataset.xtwMode || 'keep_new';
        syncModeUi();
        return;
      }
      const pickBtn = e.target.closest('[data-xtw-pick-pid]');
      if (pickBtn) {
        curTargetPid = pickBtn.dataset.xtwPickPid || '';
        renderTargetList();
        return;
      }
      const bbBtn = e.target.closest('[data-xtw-bb]');
      if (bbBtn) {
        curBbChoice = bbBtn.dataset.xtwBb || '__none__';
        renderBbPills();
        return;
      }
      if (e.target === mask || e.target.closest('[data-xtw-close]')) {
        if (!submitting) mask.remove();
      } else if (e.target.closest('[data-xtw-diff]')) {
        const m = curMode || 'overwrite';
        const pid = curTargetPid || '';
        const orig = state.prompts.find((p) => getPromptId(p) === pid);
        const patchText = mask.querySelector('#nnpr-xtw-content')?.value ?? card.content ?? '';
        const beforeText = orig ? String(orig.content || '') : '';
        const afterText = m === 'append_cot' ? (beforeText ? `${beforeText}\n\n${patchText}` : patchText) : patchText;
        openDiffSubdialog(
          `${m === 'append_cot' ? '追加预览' : '覆盖预览'} · ${orig ? orig.name : card.name || '未命名'}`,
          beforeText,
          afterText,
          orig ? `原条目（${orig.name}）` : '原条目（空）',
          m === 'append_cot' ? '追加后的完整正文' : '覆盖后的新版正文'
        );
      } else if (e.target.closest('[data-xtw-confirm]')) {
        if (submitting) return;
        const confirmBtn = mask.querySelector('[data-xtw-confirm]');
        const mode = curMode || 'keep_new';
        const bbChoice = curBbChoice || '__none__';
        const bbNewName = (bbNewIn?.value || '').trim();
        if (bbChoice === 'new' && !bbNewName) {
          notify('请填写要新建的柏宝箱分组文件夹名称', 'warning');
          return;
        }
        const nextName = mask.querySelector('#nnpr-xtw-name')?.value.trim() || card.name || '线团补丁';
        const nextContent = mask.querySelector('#nnpr-xtw-content')?.value ?? card.content ?? '';

        if (mode === 'overwrite' || mode === 'append_cot') {
          const targetPid = curTargetPid || '';
          const origItem = state.prompts.find((p) => getPromptId(p) === targetPid);
          if (!origItem) {
            notify('请先选择一个有效的目标原条目', 'warning');
            return;
          }
          submitting = true;
          if (confirmBtn) { confirmBtn.disabled = true; confirmBtn.textContent = '写入中...'; }
          const grpSpec = resolveBaiBaiChoiceToSpec(bbChoice, bbNewName, targetPreset);
          const historyItems = [];
          try {
            await PR.updatePrompts(
              targetPreset,
              (list) => {
                const cur = list.slice();
                const idx = cur.findIndex((p) => getPromptId(p) === targetPid);
                if (idx < 0) return cur;
                const t = cur[idx];
                const beforeName = String(t.name || '');
                const beforeContent = String(t.content || '');
                const beforeRole = getPromptRole(t);
                const beforePos = getPromptPositionInfo(t);
                const beforeEnabled = Boolean(t.enabled);
                if (mode === 'append_cot') {
                  t.content = beforeContent ? `${beforeContent}\n\n${nextContent}` : nextContent;
                } else {
                  t.name = nextName || beforeName;
                  t.content = nextContent;
                  if (card.hasExplicitRole && ['system', 'user', 'assistant'].includes(card.role)) {
                    t.role = card.role;
                  }
                  const toNumOr = (v, fb) => (v !== '' && v != null && Number.isFinite(Number(v)) ? Number(v) : fb);
                  applyPromptPosition(t, {
                    type: card.hasExplicitPos ? (card.posType === 'in_chat' ? 'in_chat' : 'relative') : beforePos.type,
                    depth: card.hasExplicitDepth ? toNumOr(card.depth, beforePos.depth) : beforePos.depth,
                    order: card.hasExplicitOrder ? toNumOr(card.order, beforePos.order) : beforePos.order,
                  });
                }
                historyItems.push({
                  action: 'overwritten',
                  promptId: targetPid,
                  name: t.name,
                  beforeName,
                  beforeContent,
                  beforeRole,
                  beforePos,
                  beforeEnabled,
                  afterContent: t.content,
                  role: getPromptRole(t),
                  posType: getPromptPositionInfo(t).type,
                  depth: getPromptPositionInfo(t).depth,
                  order: getPromptPositionInfo(t).order,
                  enabled: Boolean(t.enabled),
                });
                return cur;
              },
              { deferRefresh: grpSpec.mode !== 'none' }
            );
            let groupedName = '';
            if (grpSpec.mode !== 'none') {
              groupedName = (await assignPromptsToBaiBaiGroup(targetPreset, [targetPid], grpSpec)) || '';
            }
            if (historyItems.length > 0) {
              pushAiHistoryRecord({
                targetPreset,
                refPreset: '',
                mode: 'xiantuan',
                writeMode: mode,
                folderName: groupedName || '',
                instruction: mode === 'append_cot' ? `线团追加到「${origItem.name}」` : `线团覆盖「${origItem.name}」`,
                items: historyItems,
              });
            }
            mask.remove();
            notify(
              mode === 'append_cot'
                ? `已将补丁追加到「${origItem.name}」末尾（旧版已存历史记录）`
                : `已覆盖更新「${origItem.name}」（旧版已存历史记录）`,
              'success'
            );
            await refreshCurrentPreset(true);
          } catch (err) {
            submitting = false;
            if (confirmBtn) { confirmBtn.disabled = false; confirmBtn.textContent = '✅ 确认写入预设'; }
            notify(`写入预设失败：${err.message}`, 'error');
          }
          return;
        }

        // keep_new 模式走标准 writeAiCardsToPreset
        submitting = true;
        if (confirmBtn) { confirmBtn.disabled = true; confirmBtn.textContent = '写入中...'; }
        const nextCard = {
          ...card,
          selected: true,
          name: nextName,
          content: nextContent,
        };
        const prevCards = state.aiCards;
        const prevTarget = state.aiWriteTargetPreset;
        const prevMode = state.aiWriteMode;
        const prevBb = state.aiWriteBaiBaiChoice;
        const prevBbNew = state.aiWriteBaiBaiNewName;
        state.aiCards = [nextCard];
        state.aiWriteTargetPreset = targetPreset;
        state.aiWriteMode = 'keep_new';
        state.aiWriteBaiBaiChoice = bbChoice;
        state.aiWriteBaiBaiNewName = bbNewName;
        mask.remove();
        try {
          await writeAiCardsToPreset(0);
        } finally {
          submitting = false;
          state.aiCards = prevCards;
          state.aiWriteTargetPreset = prevTarget;
          state.aiWriteMode = prevMode;
          state.aiWriteBaiBaiChoice = prevBb;
          state.aiWriteBaiBaiNewName = prevBbNew;
          renderModalContent(true);
        }
      }
    });
    host.appendChild(mask);
  }

  async function openXiantuanBatchWriteModal(cards) {
    if (!Array.isArray(cards) || cards.length === 0 || !state.currentPreset) {
      notify('请先打开一个目标预设后再批量写入补丁', 'warning');
      return;
    }
    const targetPreset = state.currentPreset;
    await preloadBaiBaiGroupsForPresets([targetPreset]);
    const old = DOC.getElementById('nnpr-xt-batch-write-submodal');
    if (old) old.remove();
    const host = DOC.getElementById(ROOT_ID) || DOC.body;
    const bb = state.baibaiGroupsCache[targetPreset];
    const groups = Array.isArray(bb?.groups) ? bb.groups : [];

    const rows = cards.map((c, idx) => {
      const sug = String(c.suggestedGroup || '').trim();
      const matched = sug ? groups.find((g) => String(g.name || '').trim().toLowerCase() === sug.toLowerCase()) : null;
      return {
        idx,
        card: c,
        matchedGrpId: matched ? matched.id : '',
        autoNewGrp: !matched && sug ? sug : '',
      };
    });

    let dupMode = 'keep_new';
    const rowGrpValues = rows.map((r) =>
      r.matchedGrpId ? `grp:${r.matchedGrpId}` : r.autoNewGrp ? `new:${r.autoNewGrp}` : '__none__'
    );

    const renderRowGrpPills = (idx, autoNewGrp) => {
      const curVal = rowGrpValues[idx] || '__none__';
      const opts = [
        ['__none__', '📂 不分组'],
        ...groups.map((g) => [`grp:${g.id}`, `📁 ${g.name}`]),
        ...(autoNewGrp ? [[`new:${autoNewGrp}`, `➕ 新建：${autoNewGrp}`]] : []),
      ];
      return opts
        .map(
          ([v, lb]) =>
            `<button type="button" class="nnpr-pill ${curVal === v ? 'active' : ''}" data-xtbw-row-grp="${escapeHtml(v)}" data-idx="${idx}" style="font-size:11px; padding:3px 8px;">${escapeHtml(lb)}</button>`
        )
        .join('');
    };

    const mask = DOC.createElement('div');
    mask.id = 'nnpr-xt-batch-write-submodal';
    mask.className = 'nnpr-submodal-mask';
    mask.innerHTML = `
      <div class="nnpr-submodal" style="width:min(540px,100%); max-height:86dvh;">
        <div class="nnpr-submodal-hd">
          <div>
            <strong>📥 一键写入全部补丁卡（共 ${rows.length} 张）</strong>
            <div class="nnpr-muted" style="margin-top:2px;">目标预设「${escapeHtml(targetPreset)}」· 点击胶囊自由指定柏宝箱分组并记入历史</div>
          </div>
          <button type="button" class="nnpr-btn nnpr-btn-icon" data-xtbw-close="1">✕</button>
        </div>
        <div class="nnpr-submodal-bd" style="display:flex; flex-direction:column; gap:10px;">
          <div>
            <div class="nnpr-muted" style="font-size:12px; margin-bottom:5px;">重名策略：</div>
            <div class="nnpr-pills">
              <button type="button" class="nnpr-pill active" data-xtbw-dup="keep_new">🆕 保留原版新建</button>
              <button type="button" class="nnpr-pill" data-xtbw-dup="overwrite">♻️ 覆盖同名</button>
              <button type="button" class="nnpr-pill" data-xtbw-dup="skip">⏭️ 跳过同名</button>
            </div>
          </div>
          <div style="padding:8px; border-radius:10px; background:var(--nn-bg-soft); border:1px solid var(--nn-border);">
            <div class="nnpr-muted" style="font-size:11.5px; margin-bottom:5px;">📁 批量统一指定分组（一键应用到下方全部卡片）：</div>
            <div class="nnpr-pills">
              <button type="button" class="nnpr-pill" data-xtbw-batch-grp="__none__">📂 全部不分组</button>
              ${groups
                .map(
                  (g) =>
                    `<button type="button" class="nnpr-pill" data-xtbw-batch-grp="grp:${escapeHtml(g.id)}">📁 ${escapeHtml(g.name)}</button>`
                )
                .join('')}
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px;">
            ${rows
              .map((r) => {
                const c = r.card;
                const posTag = c.posType === 'in_chat' ? `@D${Number.isFinite(Number(c.depth)) ? Number(c.depth) : 4}` : '相对';
                return `
                  <div style="flex-shrink:0; padding:8px 10px; border-radius:10px; background:var(--nn-bg-soft); border:1px solid var(--nn-border); display:flex; flex-direction:column; gap:6px;">
                    <div style="display:flex; align-items:center; gap:6px;">
                      <input type="checkbox" class="nnpr-xtbw-chk" data-idx="${r.idx}" checked />
                      <input type="text" class="nnpr-input nnpr-xtbw-name" data-idx="${r.idx}" value="${escapeHtml(c.name || '')}" style="flex:1; min-height:30px; font-size:12.5px;" />
                    </div>
                    <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                      <span class="nnpr-badge" style="font-size:10.5px;">${escapeHtml(c.role || 'system')} · ${posTag} · ~${estimateTokens(c.content)}t</span>
                    </div>
                    <div class="nnpr-pills nnpr-xtbw-grp-pills" data-idx="${r.idx}">
                      ${renderRowGrpPills(r.idx, r.autoNewGrp)}
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>
        </div>
        <div class="nnpr-submodal-ft">
          <button type="button" class="nnpr-btn nnpr-btn-sm" data-xtbw-close="1">取消</button>
          <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-xtbw-confirm="1">✅ 确认全部写入</button>
        </div>
      </div>
    `;

    let submitting = false;
    mask.addEventListener('click', async (e) => {
      const dupBtn = e.target.closest('[data-xtbw-dup]');
      if (dupBtn) {
        dupMode = dupBtn.dataset.xtbwDup || 'keep_new';
        mask.querySelectorAll('[data-xtbw-dup]').forEach((b) => {
          b.classList.toggle('active', b.dataset.xtbwDup === dupMode);
        });
        return;
      }
      const batchGrpBtn = e.target.closest('[data-xtbw-batch-grp]');
      if (batchGrpBtn) {
        const nextVal = batchGrpBtn.dataset.xtbwBatchGrp || '__none__';
        rows.forEach((r) => {
          rowGrpValues[r.idx] = nextVal;
          const slot = mask.querySelector(`.nnpr-xtbw-grp-pills[data-idx="${r.idx}"]`);
          if (slot) slot.innerHTML = renderRowGrpPills(r.idx, r.autoNewGrp);
        });
        return;
      }
      const rowGrpBtn = e.target.closest('[data-xtbw-row-grp]');
      if (rowGrpBtn) {
        const idx = Number(rowGrpBtn.dataset.idx);
        rowGrpValues[idx] = rowGrpBtn.dataset.xtbwRowGrp || '__none__';
        const slot = mask.querySelector(`.nnpr-xtbw-grp-pills[data-idx="${idx}"]`);
        if (slot && rows[idx]) slot.innerHTML = renderRowGrpPills(idx, rows[idx].autoNewGrp);
        return;
      }
      if (e.target === mask || e.target.closest('[data-xtbw-close]')) {
        if (!submitting) mask.remove();
        return;
      }
      if (!e.target.closest('[data-xtbw-confirm]')) return;
      if (submitting) return;
      const confirmBtn = mask.querySelector('[data-xtbw-confirm]');
      const chosenRows = [];
      mask.querySelectorAll('.nnpr-xtbw-chk').forEach((chk) => {
        if (!chk.checked) return;
        const idx = Number(chk.dataset.idx);
        const orig = rows[idx];
        if (!orig) return;
        const nameVal = mask.querySelector(`.nnpr-xtbw-name[data-idx="${idx}"]`)?.value.trim() || orig.card.name || `线团补丁 ${idx + 1}`;
        const grpVal = rowGrpValues[idx] || '__none__';
        chosenRows.push({ card: { ...orig.card, name: nameVal }, grpVal });
      });
      if (chosenRows.length === 0) {
        notify('请至少勾选 1 张要写入的补丁卡', 'warning');
        return;
      }

      submitting = true;
      if (confirmBtn) { confirmBtn.disabled = true; confirmBtn.textContent = '写入中...'; }

      const toNumOr = (v, fb) => (v !== '' && v != null && Number.isFinite(Number(v)) ? Number(v) : fb);
      const hasAnyGroup = chosenRows.some((r) => r.grpVal && r.grpVal !== '__none__');
      const historyItems = [];
      const groupBuckets = new Map(); // grpKey -> { spec, ids: [] }
      let createdCount = 0;
      let overwrittenCount = 0;
      let skippedCount = 0;

      const addToBucket = (grpVal, pid) => {
        if (!grpVal || grpVal === '__none__' || !pid) return;
        let spec = { mode: 'none' };
        if (grpVal.startsWith('grp:')) {
          spec = resolveBaiBaiChoiceToSpec(grpVal, '', targetPreset);
        } else if (grpVal.startsWith('new:')) {
          spec = resolveBaiBaiChoiceToSpec('new', grpVal.slice(4), targetPreset);
        }
        if (spec.mode === 'none') return;
        const key = spec.mode === 'existing' ? `id:${spec.groupId}` : `new:${String(spec.groupName || '').trim().toLowerCase()}`;
        if (!groupBuckets.has(key)) groupBuckets.set(key, { spec, ids: [] });
        groupBuckets.get(key).ids.push(pid);
      };

      try {
        await PR.updatePrompts(
          targetPreset,
          (list) => {
            const cur = list.slice();
            const grpMemberMap = new Map();
            chosenRows.forEach(({ card, grpVal }) => {
              const baseName = String(card.name || '线团补丁').trim();
              const matchIdx = cur.findIndex(
                (p) => !isPlaceholderPrompt(p) && String(p.name || '').trim().toLowerCase() === baseName.toLowerCase()
              );
              if (dupMode === 'skip' && matchIdx >= 0) {
                skippedCount++;
                return;
              }
              const nextDepth = toNumOr(card.depth, 4);
              const nextOrder = toNumOr(card.order, 100);
              const nextRole = ['system', 'user', 'assistant'].includes(card.role) ? card.role : 'system';
              const nextPosType = card.posType === 'in_chat' ? 'in_chat' : 'relative';

              if (dupMode === 'overwrite' && matchIdx >= 0) {
                const t = cur[matchIdx];
                const pid = getPromptId(t);
                const beforeName = String(t.name || '');
                const beforeContent = String(t.content || '');
                const beforeRole = getPromptRole(t);
                const beforePos = getPromptPositionInfo(t);
                const beforeEnabled = Boolean(t.enabled);
                t.name = baseName || beforeName;
                t.content = card.content || '';
                t.enabled = card.enabled !== false;
                if (card.hasExplicitRole !== false) t.role = nextRole;
                applyPromptPosition(t, {
                  type: card.hasExplicitPos !== false ? nextPosType : beforePos.type,
                  depth: card.hasExplicitDepth !== false ? nextDepth : beforePos.depth,
                  order: card.hasExplicitOrder !== false ? nextOrder : beforePos.order,
                });
                overwrittenCount++;
                addToBucket(grpVal, pid);
                historyItems.push({
                  action: 'overwritten',
                  promptId: pid,
                  name: t.name,
                  beforeName,
                  beforeContent,
                  beforeRole,
                  beforePos,
                  beforeEnabled,
                  afterContent: t.content,
                  role: getPromptRole(t),
                  posType: getPromptPositionInfo(t).type,
                  depth: getPromptPositionInfo(t).depth,
                  order: getPromptPositionInfo(t).order,
                  enabled: t.enabled,
                });
                return;
              }

              const newId = genUniquePromptId(cur);
              const item = {
                id: newId,
                identifier: newId,
                name: baseName,
                enabled: card.enabled !== false,
                role: nextRole,
                content: card.content || '',
              };
              applyPromptPosition(item, { type: nextPosType, depth: nextDepth, order: nextOrder });

              // 若指定了已有柏宝箱分组，按原顺序插入该分组末尾（同步更新可变 Set 防止倒序）
              let inserted = false;
              if (grpVal.startsWith('grp:')) {
                let mIds = grpMemberMap.get(grpVal);
                if (!mIds) {
                  const spec = resolveBaiBaiChoiceToSpec(grpVal, '', targetPreset);
                  mIds = getGroupMemberIdSet(targetPreset, spec);
                  grpMemberMap.set(grpVal, mIds);
                }
                if (mIds.size > 0) {
                  let lastIdx = -1;
                  for (let i = 0; i < cur.length; i++) {
                    if (mIds.has(getPromptId(cur[i]))) lastIdx = i;
                  }
                  if (lastIdx >= 0) {
                    cur.splice(lastIdx + 1, 0, item);
                    inserted = true;
                  }
                }
                mIds.add(newId);
              }
              if (!inserted) cur.push(item);
              createdCount++;
              addToBucket(grpVal, newId);
              historyItems.push({
                action: 'created',
                promptId: newId,
                name: baseName,
                beforeName: null,
                beforeContent: null,
                afterContent: item.content,
                role: item.role,
                posType: nextPosType,
                depth: nextDepth,
                order: nextOrder,
                enabled: item.enabled,
              });
            });
            return cur;
          },
          { deferRefresh: hasAnyGroup }
        );

        const groupedNames = [];
        for (const { spec, ids } of groupBuckets.values()) {
          if (ids.length > 0) {
            const gn = await assignPromptsToBaiBaiGroup(targetPreset, ids, spec);
            if (gn) groupedNames.push(gn);
          }
        }
        if (historyItems.length > 0) {
          pushAiHistoryRecord({
            targetPreset,
            refPreset: '',
            mode: 'xiantuan-batch',
            writeMode: dupMode,
            folderName: groupedNames.join('、'),
            instruction: `线团一键批量写入 ${historyItems.length} 张补丁卡`,
            items: historyItems,
          });
        }
        mask.remove();
        const partsMsg = [];
        if (createdCount > 0) partsMsg.push(`新增 ${createdCount} 条`);
        if (overwrittenCount > 0) partsMsg.push(`覆盖 ${overwrittenCount} 条`);
        if (skippedCount > 0) partsMsg.push(`跳过 ${skippedCount} 条`);
        const grpNote = groupedNames.length > 0 ? `，已归入柏宝箱分组「${groupedNames.join(' / ')}」` : '';
        notify(`已完成批量写入：${partsMsg.join('、') || '无变更'}${grpNote}`, 'success');
        await refreshCurrentPreset(true);
      } catch (err) {
        submitting = false;
        if (confirmBtn) { confirmBtn.disabled = false; confirmBtn.textContent = '✅ 确认全部写入'; }
        notify(`批量写入失败：${err.message}`, 'error');
      }
    });
    host.appendChild(mask);
  }


  const DEFAULT_XT_PROMPTS = [
    {
      id: 'locator',
      label: '📍 缝合定位军师',
      sys: '你是宁宁的 SillyTavern 预设缝合助手「线团」。收到外部规则或小剧场时，请先结合当前预设目录地图，给出明确落位建议（放哪个柏宝箱分组、插在哪条之后、@D深度与角色、是否需加入思维链），再输出可直接写入的补丁卡。',
    },
    {
      id: 'cot_merge',
      label: '🧠 CoT原地缝合',
      sys: '你是预设思维链（CoT）缝合专家。请严格保留原有 CoT 结构和既有步骤，仅将用户新增的规则或检查步骤无缝合并进最合理的段落中，绝不删改原有无关内容。补丁卡请标注原 CoT 条目名。',
    },
    {
      id: 'format_mimic',
      label: '📐 格式模仿改写',
      sys: '请把用户给的大白话规则改写为干净、克制、可直接粘贴进酒馆预设的结构化格式（XML/YAML/精简条目），并尽量模仿当前预设内参考条目的语气与结构。',
    },
    {
      id: 'dual_card',
      label: '✍️ 主条+召回CoT',
      sys: '请输出 2 张联动补丁卡：① 主条目（含推荐的 NAME / ROLE / POSITION / DEPTH / GROUP）；② 召回 CoT 钩子（1-2 句极简防忘提醒，例如回复前检查并落实该规则）。',
    },
  ];

  function isCotPromptEntry(p) {
    const t = `${p?.name || ''}\n${(p?.content || '').slice(0, 300)}`;
    return /(?<![a-z])cot(?![a-z])|thinking|思维链|思考过程|草稿纸|自检|内心独白/i.test(t);
  }

  function buildPresetDirectoryMapText() {
    if (!state.currentPreset || !Array.isArray(state.prompts)) return '';
    const bb = detectBaiBaiPresetGroups(state.currentPreset, state.prompts);
    const grpByPid = new Map();
    (bb.groups || []).forEach((g) => (g.promptIds || []).forEach((pid) => grpByPid.set(pid, g.name)));
    const lines = [];
    state.prompts.forEach((p, idx) => {
      if (isPlaceholderPrompt(p)) return;
      const pid = getPromptId(p);
      const pos = getPromptPositionInfo(p);
      const posStr = pos.type === 'in_chat' ? `@D${pos.depth}` : '相对';
      const cotMark = isCotPromptEntry(p) ? '🧠' : '';
      const grp = grpByPid.get(pid) || '未分组';
      lines.push(`#${idx + 1} | ${grp} | ${cotMark}${p.name || pid} | ${getPromptRole(p)}/${posStr} | ${p.enabled ? '开' : '关'}`);
    });
    return lines.join('\n');
  }

  function getSafeUrlOrigin(rawUrl) {
    try {
      const u = new URL(String(rawUrl || '').trim());
      return u.origin || '';
    } catch {
      return '';
    }
  }

  function renderApiChannelCards(actionName = 'select-quick-api') {
    const isMain = aiApiStore.apiMode !== 'custom' || !aiApiStore.activeCustomApiId;
    const cards = [
      {
        val: 'main',
        title: '🏠 酒馆主 API',
        sub: '跟随 SillyTavern 当前主连接',
        active: isMain,
      },
      ...(aiApiStore.customApis || []).map((a) => ({
        val: `custom:${a.id}`,
        title: `🔌 ${a.name || a.model || '未命名副 API'}`,
        sub: a.model ? `模型：${a.model}` : a.baseUrl || '未填模型',
        active: !isMain && aiApiStore.activeCustomApiId === a.id,
      })),
    ];
    return `<div style="display:flex; flex-direction:column; gap:6px; max-height:220px; overflow-y:auto;">
      ${cards
        .map(
          (c) => `<button type="button" data-action="${escapeHtml(actionName)}" data-val="${escapeHtml(c.val)}" style="flex-shrink:0; width:100%; text-align:left; display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 10px; border-radius:11px; border:1px solid ${
            c.active ? 'var(--nn-accent)' : 'var(--nn-border)'
          }; background:${c.active ? 'rgba(110,150,255,0.16)' : 'var(--nn-bg-soft)'}; color:var(--nn-text); cursor:pointer;">
            <div style="min-width:0; flex:1;">
              <div style="font-size:12.5px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(c.title)}</div>
              <div class="nnpr-muted" style="font-size:11px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(c.sub)}</div>
            </div>
            <span style="flex-shrink:0; font-size:12px; font-weight:700; color:${c.active ? 'var(--nn-accent)' : 'transparent'};">${c.active ? '✓' : '·'}</span>
          </button>`
        )
        .join('')}
    </div>`;
  }

  function openXiantuanSessionPickerModal() {
    const old = DOC.getElementById('nnpr-xt-sess-picker-modal');
    if (old) old.remove();
    const isLight = state.store.theme === 'light' || state.store.theme === 'glass-ice' || state.store.theme === 'glass-ios26';
    const cardBg = isLight ? 'rgba(252,253,255,0.97)' : 'rgba(24,28,44,0.96)';
    const cardFg = isLight ? '#182033' : '#f3f5fa';
    const borderCol = isLight ? 'rgba(24,32,51,0.14)' : 'rgba(255,255,255,0.18)';
    const itemBg = isLight ? 'rgba(24,32,51,0.04)' : 'rgba(255,255,255,0.06)';
    const actBg = isLight ? 'rgba(62,110,235,0.15)' : 'rgba(110,150,255,0.24)';
    const actBorder = isLight ? 'rgba(62,110,235,0.65)' : 'rgba(130,170,255,0.75)';

    const wrap = DOC.createElement('div');
    wrap.id = 'nnpr-xt-sess-picker-modal';
    wrap.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'right:0',
      'bottom:0',
      'width:100vw',
      'height:var(--tt-base-viewport-height, 100dvh)',
      'max-height:100vh',
      'z-index:2147483600 !important',
      'background:rgba(0,0,0,0.56)',
      'display:flex',
      'align-items:flex-start',
      'justify-content:center',
      'overflow-y:auto',
      '-webkit-overflow-scrolling:touch',
      'padding:max(16px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) 12px max(16px, var(--tt-inset-bottom, env(safe-area-inset-bottom, 0px)))',
      'box-sizing:border-box',
      'backdrop-filter:blur(8px)',
    ].join(';') + ';';

    const sessions = Array.isArray(xtStore.sessions) ? xtStore.sessions : [];
    wrap.innerHTML = `
      <div style="width:calc(100vw - 24px); max-width:440px; max-height:78dvh; margin:auto 0; flex-shrink:0; background:${cardBg}; color:${cardFg}; border-radius:16px; padding:14px; border:1px solid ${borderCol}; box-shadow:0 18px 44px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:10px; box-sizing:border-box;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-shrink:0;">
          <strong style="font-size:14px;">💬 切换线团对话（共 ${sessions.length} 个）</strong>
          <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
            <button type="button" data-xtsp="new" style="padding:5px 9px; border-radius:9px; border:1px solid ${actBorder}; background:${actBg}; color:${cardFg}; font-size:12px; font-weight:600; cursor:pointer;">＋ 新建对话</button>
            <button type="button" data-xtsp="close" style="padding:5px 9px; border-radius:9px; border:1px solid ${borderCol}; background:${itemBg}; color:${cardFg}; font-size:12px; cursor:pointer;">关闭</button>
          </div>
        </div>
        <div style="display:flex; flex-direction:column; gap:6px; overflow-y:auto; -webkit-overflow-scrolling:touch; flex:1; min-height:0;">
          ${sessions
            .map((sessItem) => {
              const isAct = sessItem.id === xtStore.activeId;
              return `<button type="button" data-xtsp="pick" data-id="${escapeHtml(sessItem.id)}" style="flex-shrink:0; width:100%; display:flex; align-items:center; justify-content:space-between; gap:8px; padding:10px 11px; border-radius:11px; border:1px solid ${isAct ? actBorder : borderCol}; background:${isAct ? actBg : itemBg}; color:${cardFg}; white-space:normal; word-break:break-word; text-align:left; cursor:pointer; box-sizing:border-box;">
                <div style="flex:1; min-width:0;">
                  <div style="font-size:13px; font-weight:${isAct ? '700' : '500'}; line-height:1.4;">${escapeHtml(sessItem.title || '未命名对话')}</div>
                  <div style="font-size:11px; opacity:0.7; margin-top:2px;">共 ${(sessItem.messages || []).length} 条消息</div>
                </div>
                <span style="flex-shrink:0; font-size:14px; font-weight:700; color:${isAct ? '#5b8cff' : 'transparent'};">${isAct ? '✓' : '·'}</span>
              </button>`;
            })
            .join('')}
        </div>
      </div>
    `;

    wrap.addEventListener('click', (e) => {
      if (e.target === wrap || e.target.closest('[data-xtsp="close"]')) {
        wrap.remove();
        return;
      }
      if (e.target.closest('[data-xtsp="new"]')) {
        wrap.remove();
        const ns = createXiantuanSession();
        xtStore.sessions.unshift(ns);
        xtStore.activeId = ns.id;
        saveXiantuanStore();
        renderModalContent(false);
        scrollXiantuanBottom();
        return;
      }
      const pickBtn = e.target.closest('[data-xtsp="pick"]');
      if (pickBtn) {
        const nextId = pickBtn.dataset.id;
        if (nextId) {
          xtStore.activeId = nextId;
          saveXiantuanStore();
          wrap.remove();
          renderModalContent(false);
          scrollXiantuanBottom();
        }
      }
    });

    (DOC.documentElement || DOC.body).appendChild(wrap);
  }

  // ===== 通用原生 <select> 自动接管器（v2.3.2：消灭手机端毛玻璃背后的原生下拉框） =====
  function syncSelectProxy(selectEl) {
    if (!selectEl) return;
    const proxy = selectEl._nnSelectProxy || (selectEl.nextElementSibling && selectEl.nextElementSibling.classList && selectEl.nextElementSibling.classList.contains('nnpr-select-proxy') ? selectEl.nextElementSibling : null);
    if (!proxy) return;
    const opts = Array.from(selectEl.options || []);
    const selOpt = opts.find((o) => o.selected) || opts[selectEl.selectedIndex] || opts[0];
    const lblEl = proxy.querySelector('.nnpr-select-proxy-label');
    if (lblEl) {
      lblEl.textContent = selOpt ? String(selOpt.textContent || selOpt.label || selOpt.value || '').trim() : '请选择...';
    }
    proxy.disabled = Boolean(selectEl.disabled);
    proxy.style.opacity = selectEl.disabled ? '0.55' : '';
  }

  function openCustomSelectSheet(selectEl) {
    if (!selectEl || selectEl.disabled) return;
    const old = DOC.getElementById('nnpr-custom-select-sheet');
    if (old) old.remove();

    const isLight = state.store.theme === 'light' || state.store.theme === 'glass-ice' || state.store.theme === 'glass-ios26';
    const cardBg = isLight ? 'rgba(252,253,255,0.98)' : 'rgba(24,28,44,0.96)';
    const cardFg = isLight ? '#182033' : '#f3f5fa';
    const borderCol = isLight ? 'rgba(24,32,51,0.14)' : 'rgba(255,255,255,0.18)';
    const itemBg = isLight ? 'rgba(24,32,51,0.04)' : 'rgba(255,255,255,0.06)';
    const actBg = isLight ? 'rgba(62,110,235,0.15)' : 'rgba(110,150,255,0.25)';
    const actBorder = isLight ? 'rgba(62,110,235,0.65)' : 'rgba(130,170,255,0.75)';

    // 提取所有选项（支持 optgroup 与 disabled）
    const entries = [];
    const curVal = selectEl.value;
    let totalOpts = 0;
    Array.from(selectEl.children || []).forEach((child) => {
      const tag = String(child.tagName || '').toUpperCase();
      if (tag === 'OPTGROUP') {
        const gLabel = child.label || '';
        const groupOpts = Array.from(child.children || [])
          .filter((o) => String(o.tagName || '').toUpperCase() === 'OPTION')
          .map((o) => ({
            type: 'option',
            value: o.value,
            label: String(o.textContent || o.label || o.value || '').trim(),
            disabled: Boolean(child.disabled || o.disabled),
            selected: o.value === curVal,
          }));
        if (groupOpts.length > 0) {
          entries.push({ type: 'group', label: gLabel, items: groupOpts });
          totalOpts += groupOpts.length;
        }
      } else if (tag === 'OPTION') {
        entries.push({
          type: 'option',
          value: child.value,
          label: String(child.textContent || child.label || child.value || '').trim(),
          disabled: Boolean(child.disabled),
          selected: child.value === curVal,
        });
        totalOpts++;
      }
    });

    const showSearch = totalOpts >= 8;
    let query = '';
    let composing = false;

    const wrap = DOC.createElement('div');
    wrap.id = 'nnpr-custom-select-sheet';
    wrap.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'right:0',
      'bottom:0',
      'width:100vw',
      'height:var(--tt-base-viewport-height, 100dvh)',
      'max-height:100vh',
      'z-index:2147483600 !important',
      'background:rgba(0,0,0,0.56)',
      'display:flex',
      'align-items:flex-start',
      'justify-content:center',
      'overflow-y:auto',
      '-webkit-overflow-scrolling:touch',
      'padding:max(16px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) 12px max(16px, var(--tt-inset-bottom, env(safe-area-inset-bottom, 0px)))',
      'box-sizing:border-box',
      'backdrop-filter:blur(8px)',
    ].join(';') + ';';

    wrap.innerHTML = `
      <div style="max-width:440px; width:calc(100vw - 24px); max-height:78dvh; margin:auto 0; flex-shrink:0; background:${cardBg}; color:${cardFg}; border-radius:16px; padding:14px; border:1px solid ${borderCol}; box-shadow:0 18px 44px rgba(0,0,0,0.45); display:flex; flex-direction:column; gap:9px; box-sizing:border-box;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-shrink:0;">
          <strong style="font-size:13.5px;">请选择（共 ${totalOpts} 项）</strong>
          <button type="button" data-csel="close" style="padding:5px 10px; border-radius:9px; border:1px solid ${borderCol}; background:${itemBg}; color:${cardFg}; font-size:12px; cursor:pointer;">关闭</button>
        </div>
        ${
          showSearch
            ? `<input type="text" id="nnpr-csel-search" placeholder="搜索选项..." value="" style="width:100%; box-sizing:border-box; padding:7px 9px; border-radius:10px; border:1px solid ${borderCol}; background:${isLight ? '#fff' : 'rgba(255,255,255,0.08)'}; color:${cardFg}; font-size:13px; flex-shrink:0;" />`
            : ''
        }
        <div id="nnpr-csel-list" style="display:flex; flex-direction:column; gap:6px; overflow-y:auto; -webkit-overflow-scrolling:touch; flex:1; min-height:0;"></div>
      </div>
    `;

    const closeSheet = () => {
      try { wrap.remove(); } catch { /* ignore */ }
    };

    const listEl = wrap.querySelector('#nnpr-csel-list');
    const renderOptions = () => {
      if (!listEl) return;
      const q = query.trim().toLowerCase();
      const htmlParts = [];
      const renderOptBtn = (opt) => {
        const isSel = opt.selected;
        return `<button type="button" data-csel="pick" data-val="${escapeHtml(opt.value)}" ${opt.disabled ? 'disabled' : ''} style="flex-shrink:0; min-height:42px; width:100%; display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 11px; border-radius:10px; border:1px solid ${isSel ? actBorder : borderCol}; background:${isSel ? actBg : itemBg}; color:${cardFg}; opacity:${opt.disabled ? '0.45' : '1'}; font-size:13px; font-weight:${isSel ? '600' : '400'}; white-space:normal; word-break:break-word; text-align:left; cursor:${opt.disabled ? 'not-allowed' : 'pointer'}; box-sizing:border-box;">
          <span style="flex:1; min-width:0; line-height:1.4;">${escapeHtml(opt.label)}</span>
          <span style="flex-shrink:0; font-weight:700; color:${isSel ? '#5b8cff' : 'transparent'};">${isSel ? '✓' : '·'}</span>
        </button>`;
      };

      entries.forEach((entry) => {
        if (entry.type === 'group') {
          const matched = entry.items.filter((o) => !q || o.label.toLowerCase().includes(q) || entry.label.toLowerCase().includes(q));
          if (matched.length > 0) {
            htmlParts.push(`<div style="flex-shrink:0; font-size:11px; font-weight:700; opacity:0.65; padding:4px 4px 1px;">${escapeHtml(entry.label)}</div>`);
            matched.forEach((o) => htmlParts.push(renderOptBtn(o)));
          }
        } else {
          if (!q || entry.label.toLowerCase().includes(q)) {
            htmlParts.push(renderOptBtn(entry));
          }
        }
      });

      listEl.innerHTML = htmlParts.length > 0
        ? htmlParts.join('')
        : '<div style="flex-shrink:0; padding:14px; text-align:center; font-size:12px; opacity:0.7;">没有匹配的选项</div>';
    };

    renderOptions();

    const sInput = wrap.querySelector('#nnpr-csel-search');
    if (sInput) {
      sInput.addEventListener('compositionstart', () => { composing = true; });
      sInput.addEventListener('compositionend', (ev) => {
        composing = false;
        query = ev.target.value;
        renderOptions();
      });
      sInput.addEventListener('input', (ev) => {
        query = ev.target.value;
        if (!composing) renderOptions();
      });
    }

    wrap.addEventListener('click', (e) => {
      if (e.target === wrap || e.target.closest('[data-csel="close"]')) {
        closeSheet();
        return;
      }
      const btn = e.target.closest('[data-csel="pick"]');
      if (btn && !btn.disabled) {
        selectEl.value = btn.dataset.val ?? '';
        syncSelectProxy(selectEl);
        closeSheet();
        selectEl.dispatchEvent(new Event('input', { bubbles: true }));
        selectEl.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

    (DOC.documentElement || DOC.body).appendChild(wrap);
    // 自动将当前选中项滚入视野
    try {
      const activeBtn = listEl?.querySelector('[data-csel="pick"][style*="font-weight:600"]');
      if (activeBtn && typeof activeBtn.scrollIntoView === 'function') {
        activeBtn.scrollIntoView({ block: 'nearest' });
      }
    } catch { /* ignore */ }
  }

  function upgradeAllSelects(container) {
    if (!container || typeof container.querySelectorAll !== 'function') return;
    const selects = container.querySelectorAll('select');
    selects.forEach((el) => {
      if (el.dataset && el.dataset.nnSelectUpgraded === '1') {
        syncSelectProxy(el);
        return;
      }
      if (!el.parentNode) return;
      el.dataset.nnSelectUpgraded = '1';
      el.classList.add('nnpr-native-select-hidden');

      const proxy = DOC.createElement('button');
      proxy.type = 'button';
      proxy.className = 'nnpr-select nnpr-select-proxy';
      if (el.title) proxy.title = el.title;
      // 继承关键内联布局样式
      ['flex', 'width', 'minWidth', 'maxWidth', 'gridColumn', 'fontSize', 'padding', 'minHeight', 'background', 'color', 'border', 'borderRadius'].forEach((prop) => {
        if (el.style && el.style[prop]) proxy.style[prop] = el.style[prop];
      });
      proxy.innerHTML = '<span class="nnpr-select-proxy-label"></span><span style="flex-shrink:0; opacity:0.72; font-size:11px;">▾</span>';
      el._nnSelectProxy = proxy;

      proxy.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openCustomSelectSheet(el);
      });
      el.addEventListener('change', () => syncSelectProxy(el));
      el.parentNode.insertBefore(proxy, el.nextSibling);
      syncSelectProxy(el);
    });
  }

  function renderXiantuanChatView(apiOptions, editingApi) {
    const sess = getActiveXiantuanSession();
    const attached = getXiantuanAttachedPrompts();
    const attachedTok = attached.reduce((s, p) => s + estimateTokens(p.content || ''), 0);
    const totalCtxTok = estimateXiantuanContextTokens(sess);
    const tokColor = totalCtxTok >= 12000 ? '#ff6b7a' : totalCtxTok >= 6000 ? '#f0b44c' : 'var(--nn-text-muted)';

    const renderBubbleHtml = (m) => {
      const isUser = m.role === 'user';
      const parts = isUser ? [{ type: 'text', text: m.content }] : splitXiantuanMessageParts(m.content);
      const cardParts = parts.filter((pt) => pt.type === 'card');
      let batchBarRendered = false;
      const bodyHtml = parts
        .map((pt) => {
          if (pt.type === 'text') {
            return `<div class="nnpr-xt-prose">${escapeHtml(pt.text).replace(/\n/g, '<br>')}</div>`;
          }
          const c = pt.card;
          const posTag = c.posType === 'in_chat' ? `@D${Number.isFinite(Number(c.depth)) ? Number(c.depth) : 4}` : '相对';
          let batchBar = '';
          if (!batchBarRendered && cardParts.length >= 2) {
            batchBarRendered = true;
            batchBar = `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 9px;margin:6px 0;border-radius:10px;background:rgba(125,180,255,0.13);border:1px solid rgba(125,180,255,0.30);flex-wrap:wrap;">
                <span style="font-size:11.5px;">🧩 本条共 <b>${cardParts.length}</b> 张补丁卡（可按推荐分组一键归位）</span>
                <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="xt-patch-write-all" data-mid="${escapeHtml(m.id)}">📥 一键写入全部（${cardParts.length} 张）</button>
              </div>`;
          }
          return `${batchBar}
            <details class="nnpr-xt-patch">
              <summary style="flex-wrap:wrap;gap:4px;">
                <span class="nnpr-xt-patch-title">🧩 ${escapeHtml(c.name)}</span>
                <span style="display:inline-flex;gap:4px;align-items:center;flex-wrap:wrap;">
                  ${c.suggestedGroup ? `<span class="nnpr-badge" style="font-size:10.5px;background:rgba(125,180,255,0.18);border-color:rgba(125,180,255,0.35);">📁 推荐分组：${escapeHtml(c.suggestedGroup)}</span>` : ''}
                  <span class="nnpr-badge" style="font-size:10.5px;">${escapeHtml(c.role)} · ${posTag} · ~${estimateTokens(c.content)}t</span>
                </span>
              </summary>
              <div class="nnpr-xt-patch-body">
                <pre>${escapeHtml(c.content)}</pre>
                <div class="nnpr-xt-patch-actions">
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="xt-patch-diff" data-mid="${escapeHtml(m.id)}" data-cidx="${pt.cardIdx}">🔍 Diff</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="xt-patch-bagu" data-mid="${escapeHtml(m.id)}" data-cidx="${pt.cardIdx}">🩺 体检</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="xt-patch-write" data-mid="${escapeHtml(m.id)}" data-cidx="${pt.cardIdx}">📥 写入预设</button>
                </div>
              </div>
            </details>`;
        })
        .join('');

      return `
        <div class="nnpr-xt-row ${isUser ? 'is-user' : 'is-ai'}">
          <div class="nnpr-xt-bubble ${isUser ? 'is-user' : 'is-ai'} ${m.pinned ? 'is-pinned' : ''}">
            <div class="nnpr-xt-meta">
              <span>${isUser ? '我' : '🧶 线团'}${m.pinned ? ' · 📌 已钉住' : ''}</span>
            </div>
            ${bodyHtml}
            <div class="nnpr-xt-actions">
              <button type="button" data-action="xt-msg-pin" data-mid="${escapeHtml(m.id)}">${m.pinned ? '📌 取消钉' : '📌 钉住'}</button>
              <button type="button" data-action="xt-msg-copy" data-mid="${escapeHtml(m.id)}">📋 复制</button>
              ${!isUser ? `<button type="button" data-action="xt-msg-bagu" data-mid="${escapeHtml(m.id)}">🩺 体检</button>` : ''}
              <button type="button" data-action="xt-msg-retry" data-mid="${escapeHtml(m.id)}">🔄 重问</button>
              <button type="button" data-action="xt-msg-del" data-mid="${escapeHtml(m.id)}">🗑️ 删</button>
            </div>
          </div>
        </div>`;
    };

    return `
      <div class="nnpr-xt-wrap">
        <div class="nnpr-xt-topbar" style="${state.xtTopbarCollapsed ? 'display:none;' : ''}">
          <button type="button" id="nnpr-xt-sess-btn" data-action="xt-sess-pick" style="width:100%; min-height:36px; display:flex; align-items:center; justify-content:space-between; gap:8px; padding:6px 10px; border-radius:9px; background:var(--nn-input-bg); border:1px solid var(--nn-border); color:var(--nn-text); text-align:left; cursor:pointer; box-sizing:border-box;">
            <span style="flex:1; min-width:0; font-size:13px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">💬 ${escapeHtml(sess.title)}</span>
            <span style="flex-shrink:0; font-size:11.5px; opacity:0.75;">${sess.messages.length}条 ▾</span>
          </button>
          <div style="display:flex; align-items:center; gap:5px; width:100%; flex-wrap:wrap;">
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="xt-sess-new" title="新建对话">＋ 新建</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="xt-sess-rename" title="重命名对话">✏️ 改名</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="xt-sess-del" title="删除当前对话">🗑️ 删</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="xt-compress" title="把早期对话压缩成备忘省 Token">🗜️ 压缩</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm ${state.xtApiQuickOpen ? 'nnpr-btn-primary' : ''}" data-action="xt-toggle-api" title="切换主/副 API">🔌 API</button>
            <span class="nnpr-xt-tok" style="margin-left:auto; color:${tokColor};" title="滑动窗口（最近10条+全部钉住）+ 带入条目预估">~${totalCtxTok >= 1000 ? (totalCtxTok / 1000).toFixed(1) + 'kt' : totalCtxTok + 't'}</span>
          </div>
        </div>

        ${
          state.xtApiQuickOpen
            ? `<div class="nnpr-card" style="padding:8px 10px; gap:6px; margin-bottom:6px;">
                <div class="nnpr-toolbar" style="justify-content:space-between;">
                  <span style="font-size:12px; font-weight:600;">🔌 线团使用接口</span>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="xt-goto-api-cfg">⚙️ 管理副 API</button>
                </div>
                ${renderApiChannelCards('select-quick-api')}
              </div>`
            : ''
        }

        <div class="nnpr-xt-attachbar">
          <button type="button" class="nnpr-pill" data-action="xt-toggle-topbar" title="折叠/展开顶栏会话条">${
            state.xtTopbarCollapsed ? '▾ 展开会话栏' : '▴ 收起'
          }</button>
          <button type="button" class="nnpr-pill ${attached.length > 0 ? 'active' : ''}" data-action="xt-open-attach">
            📎 ${attached.length > 0 ? `已带入 ${attached.length} 条 · ~${attachedTok}t` : '带入预设条目'}
          </button>
          ${
            state.store.syncSharedBanned && state.sharedBannedSets.length > 0
              ? `<button type="button" class="nnpr-pill ${state.store.aiAttachSharedBanned ? 'active' : ''}" data-action="xt-toggle-banned">🧼 共享禁词${state.store.aiAttachSharedBanned ? ' ✓' : ''}</button>`
              : ''
          }
          ${
            sess.summary
              ? `<button type="button" class="nnpr-pill ${state.xtSummaryOpen ? 'active' : ''}" data-action="xt-toggle-summary">🗜️ 历史备忘</button>`
              : ''
          }
        </div>

        ${
          state.xtSummaryOpen && sess.summary
            ? `<div class="nnpr-card" style="padding:8px 10px; gap:6px; margin-bottom:6px; font-size:12px;">
                <div class="nnpr-row" style="padding:0;">
                  <strong>🗜️ 已压缩的前文备忘</strong>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="xt-clear-summary">清空</button>
                </div>
                <div style="white-space:pre-wrap; color:var(--nn-text-muted); line-height:1.5;">${escapeHtml(sess.summary)}</div>
              </div>`
            : ''
        }

        <div class="nnpr-xt-messages" id="nnpr-xt-messages">
          ${
            sess.messages.length === 0 && !state.xtIsStreaming
              ? `<div class="nnpr-xt-empty">
                  <div style="font-size:24px; margin-bottom:6px;">🧶</div>
                  <strong>你好呀，我是你的预设调教搭档「线团」</strong>
                  <div class="nnpr-muted" style="margin-top:4px; line-height:1.55;">点上方「📎 带入预设条目」，然后直接贴一段酒馆里的翻车回复，或告诉我你想改哪条规则；我会帮你理顺冲突、给出可一键写入的补丁卡片～</div>
                </div>`
              : sess.messages.map(renderBubbleHtml).join('')
          }
          ${
            state.xtIsStreaming
              ? `<div class="nnpr-xt-row is-ai">
                  <div class="nnpr-xt-bubble is-ai">
                    <div class="nnpr-xt-meta"><span>🧶 线团 · 正在理线中...</span></div>
                    <div class="nnpr-xt-prose" id="nnpr-xt-stream-bubble">${escapeHtml(state.xtStreamText || '思考中...')}</div>
                  </div>
                </div>`
              : ''
          }
        </div>

        ${state.xtRetryStatus ? `<div class="nnpr-muted" style="font-size:11.5px; padding:2px 4px;">🔄 ${escapeHtml(state.xtRetryStatus)}</div>` : ''}
        ${
          state.xtLastError
            ? `<div style="padding:6px 9px; border-radius:8px; background:rgba(255,95,115,0.14); border:1px solid rgba(255,95,115,0.45); font-size:11.5px; margin-bottom:4px;">⚠️ ${escapeHtml(state.xtLastError)}</div>`
            : ''
        }

        ${(() => {
          const ctxMode = state.xtCtxMode || 'map';
          const ctxStatusText =
            ctxMode === 'map'
              ? '🗺️ 仅目录'
              : ctxMode === 'enabled'
              ? `⚡ 全部已开 (${attached.length})`
              : ctxMode === 'all'
              ? `📚 全部条目 (${attached.length})`
              : `📎 已带 ${attached.length} 条`;
          return `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; padding:4px 0 5px;">
              <button type="button" class="nnpr-pill ${attached.length > 0 ? 'active' : ''}" data-action="xt-open-attach" style="font-size:11.5px; padding:4px 9px; flex-shrink:0;">
                ${ctxStatusText}
              </button>
              <button type="button" class="nnpr-pill ${state.xtToolsDrawerOpen ? 'active' : ''}" data-action="xt-toggle-tools-drawer" style="font-size:11.5px; padding:4px 10px; flex-shrink:0;">
                ${state.xtToolsDrawerOpen ? '🧰 快捷工具/指令 ▲' : '🧰 快捷工具/指令 ▼'}
              </button>
            </div>
            ${
              state.xtToolsDrawerOpen
                ? `<div id="nnpr-xt-tools-drawer" style="display:flex; flex-direction:column; gap:6px; padding:8px; margin-bottom:6px; border-radius:11px; background:var(--nn-bg-soft); border:1px solid var(--nn-border);">
                    <div class="nnpr-xt-quickbar" style="margin:0;">
                      <button type="button" class="nnpr-pill" data-action="xt-quick" data-kind="split_cat">🧩 拆条并自动分类</button>
                      <button type="button" class="nnpr-pill" data-action="xt-quick" data-kind="crash">🚨 贴酒馆翻车回复</button>
                      <button type="button" class="nnpr-pill" data-action="xt-quick" data-kind="conflict">🔍 查规则冲突</button>
                      <button type="button" class="nnpr-pill" data-action="xt-quick" data-kind="bagu">🧼 去八股精修</button>
                      <button type="button" class="nnpr-pill" data-action="xt-quick" data-kind="slim">✂️ 瘦身省 Token</button>
                      <button type="button" class="nnpr-pill" data-action="xt-quick" data-kind="add">➕ 补一条新约束</button>
                    </div>
                    <div style="display:flex; gap:5px; overflow-x:auto; padding:2px 0; -webkit-overflow-scrolling:touch; flex-wrap:nowrap;">
                      ${DEFAULT_XT_PROMPTS.map((pt) => `<button type="button" class="nnpr-pill ${(state.xtPromptId || 'locator') === pt.id ? 'active' : ''}" data-action="xt-select-prompt" data-val="${escapeHtml(pt.id)}" style="flex-shrink:0; font-size:11.5px; padding:4px 9px;">${escapeHtml(pt.label)}</button>`).join('')}
                    </div>
                    <div class="nnpr-toolbar" style="margin:0; gap:5px; flex-wrap:wrap;">
                      ${[
                        ['map', '🗺️ 仅目录地图'],
                        ['enabled', '⚡ 全部已开'],
                        ['manual', '📎 手动勾选'],
                        ['all', '📚 全部条目'],
                      ].map(([m, lb]) => `<button type="button" class="nnpr-btn nnpr-btn-sm ${ctxMode === m ? 'nnpr-btn-primary' : ''}" data-action="xt-ctx-mode" data-val="${m}" style="font-size:11px; padding:3px 7px;">${lb}</button>`).join('')}
                      <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="xt-auto-pick-cot" style="font-size:11px; padding:3px 7px;">🧠 勾中CoT</button>
                      <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="xt-conflict-check" style="font-size:11px; padding:3px 7px;">⚔️ 查已开冲突</button>
                    </div>
                  </div>`
                : ''
            }
          `;
        })()}
        <div class="nnpr-xt-composer" style="align-items:stretch;">
          <textarea class="nnpr-textarea nnpr-xt-input" id="nnpr-xt-input" rows="3" placeholder="和线团聊聊要调的预设（回车换行，点右侧发送）...">${escapeHtml(state.xtInput || '')}</textarea>
          <div style="display:flex; flex-direction:column; gap:5px; justify-content:space-between; flex-shrink:0;">
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="xt-open-big-input" style="height:34px; padding:0 10px;">⛶ 大窗</button>
            ${
              state.xtIsStreaming
                ? `<button type="button" class="nnpr-btn nnpr-btn-danger nnpr-xt-send" data-action="xt-stop">⏹ 停止</button>`
                : `<button type="button" class="nnpr-btn nnpr-btn-primary nnpr-xt-send" data-action="xt-send">发送 ➤</button>`
            }
          </div>
        </div>
      </div>
    `;
  }

  function openBaguReportModal({ title = '条目', text = '', promptId = '' }) {
    const res = scanBaguCliches(text);
    const old = DOC.getElementById('nnpr-bagu-submodal');
    if (old) old.remove();
    const host = DOC.getElementById(ROOT_ID) || DOC.body;
    const mask = DOC.createElement('div');
    mask.id = 'nnpr-bagu-submodal';
    mask.className = 'nnpr-submodal-mask';
    const bodyHtml =
      res.totalHits === 0
        ? `<div class="nnpr-card" style="text-align:center; padding:18px 12px;">
            <div style="font-size:20px; margin-bottom:6px;">✨ 干净清爽！</div>
            <div class="nnpr-muted">本地 0 Token 八股与共享禁词体检未发现明显套话或标点堆砌。</div>
          </div>`
        : res.groups
            .map(
              (g) => `
              <div class="nnpr-card" style="gap:6px;">
                <strong style="font-size:12.5px;">${escapeHtml(g.cat)}</strong>
                ${g.items
                  .map(
                    (it) =>
                      `<div style="font-size:12px; line-height:1.55;">
                        <span class="nnpr-badge" style="margin-right:4px;">${it.count} 处</span>
                        <b>${escapeHtml(it.label)}：</b>
                        <span style="color:var(--nn-text-muted);">${escapeHtml(it.samples.join('、'))}</span>
                      </div>`
                  )
                  .join('')}
              </div>`
            )
            .join('');
    mask.innerHTML = `
      <div class="nnpr-submodal">
        <div class="nnpr-submodal-hd">
          <div>
            <strong>🩺 零 Token 本地八股体检 · ${escapeHtml(title)}</strong>
            <div class="nnpr-muted" style="margin-top:2px;">共检出 <b>${res.totalHits}</b> 处疑似 AI 套话/标点堆砌（含全家桶共享禁词库）</div>
          </div>
          <button type="button" class="nnpr-btn nnpr-btn-icon" data-bagu-close="1">✕</button>
        </div>
        <div class="nnpr-submodal-bd" style="display:flex; flex-direction:column; gap:8px;">
          ${bodyHtml}
        </div>
        <div class="nnpr-submodal-ft">
          ${
            res.totalHits > 0
              ? `<button type="button" class="nnpr-btn nnpr-btn-sm" data-bagu-copy="1">📋 复制体检报告</button>
                 <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-bagu-ai="1">🧼 带报告去 AI 精修</button>`
              : ''
          }
          <button type="button" class="nnpr-btn nnpr-btn-sm" data-bagu-close="1">关闭</button>
        </div>
      </div>
    `;
    mask.addEventListener('click', (e) => {
      if (e.target === mask || e.target.closest('[data-bagu-close]')) {
        mask.remove();
      } else if (e.target.closest('[data-bagu-copy]')) {
        copyTextToClipboard(res.summaryText).then((ok) =>
          notify(ok ? '已复制八股体检报告' : '复制失败', ok ? 'success' : 'error')
        );
      } else if (e.target.closest('[data-bagu-ai]')) {
        mask.remove();
        state.aiMode = 'refine';
        if (promptId) {
          state.aiSelectedIds = new Set([promptId]);
        } else {
          state.aiExtraSourceText = String(text || '');
        }
        state.aiInstruction = `请保留原条目的核心指令意图与格式结构，对照以下本地八股体检报告，替换掉里面的 AI 套话与高频水词，让表达更利落自然：\n\n${res.summaryText}`;
        state.presetTab = 'ai';
        state.aiSubMode = 'form';
        notify('已带入体检报告并切到表单精修模式，点「开始生成」即可洗稿', 'success');
        renderModalContent(false);
      }
    });
    host.appendChild(mask);
  }

  // ===== 勾选条目导出 / 复制为 TXT =====
  function formatPromptsToTxt(prompts) {
    return (prompts || [])
      .map((p, idx) => {
        const name = (p.name || getPromptId(p) || `条目 ${idx + 1}`).trim();
        const stateTag = p.enabled ? '开' : '关';
        const roleTag = getPromptRole(p);
        const posTag = getPosBadgeText(p);
        const body = String(p.content || '').trim();
        return `=== [${idx + 1}] ${name} (${stateTag} · ${roleTag} · ${posTag}) ===\n${body}`;
      })
      .join('\n\n' + '─'.repeat(36) + '\n\n');
  }

  async function copySelectedPromptsAsTxt() {
    const selected = state.prompts.filter((p) => state.batchSelectedIds.has(getPromptId(p)));
    if (selected.length === 0) {
      notify('请先勾选至少 1 条预设条目', 'warning');
      return;
    }
    const txt = formatPromptsToTxt(selected);
    const ok = await copyTextToClipboard(txt);
    notify(
      ok ? `已复制 ${selected.length} 条为 TXT 文本，可直接发给 AI 或粘贴修改` : '复制失败，请检查剪贴板权限',
      ok ? 'success' : 'error'
    );
  }

  function exportSelectedPromptsAsTxt() {
    const selected = state.prompts.filter((p) => state.batchSelectedIds.has(getPromptId(p)));
    if (selected.length === 0) {
      notify('请先勾选至少 1 条预设条目', 'warning');
      return;
    }
    const txt = formatPromptsToTxt(selected);
    const safePreset = String(state.currentPreset || 'preset').replace(/[\\/:*?"<>|]/g, '_');
    const fileName = `${safePreset}-entries-${selected.length}条.txt`;
    try {
      const BlobCtor = WIN.Blob || Blob;
      const URLApi = WIN.URL || URL;
      const blob = new BlobCtor([txt], { type: 'text/plain;charset=utf-8' });
      const url = URLApi.createObjectURL(blob);
      const a = DOC.createElement('a');
      a.href = url;
      a.download = fileName;
      a.rel = 'noopener';
      a.style.display = 'none';
      DOC.body.appendChild(a);
      a.click();
      setTimeout(() => {
        try {
          a.remove();
          URLApi.revokeObjectURL(url);
        } catch {
          // ignore
        }
      }, 15000);
      notify(`已导出 ${selected.length} 条为 TXT 文件`, 'success');
    } catch (err) {
      notify(`导出失败：${err.message}，可改用「复制为 TXT」`, 'warning');
    }
  }

  function sendSelectedPromptsToAiStudio() {
    const ids = Array.from(state.batchSelectedIds);
    state.aiSelectedIds = new Set(ids);
    state.batchSelectMode = false;
    state.batchSelectedIds.clear();
    state.presetTab = 'ai';
    if (!state.aiWriteTargetPreset) state.aiWriteTargetPreset = state.currentPreset;
    loadBaiBaiGroupsForPreset(state.aiWriteTargetPreset || state.currentPreset, false);
    renderModalContent(false);
    if (ids.length > 0) notify(`已带入 ${ids.length} 条到 AI 改写/拆分工坊`, 'success');
  }

  // ===== AI 预设改写/拆分调用引擎（复用酒馆主 API + 自定义副 API，支持流式/停止/重试） =====
  let activeAiGen = null;
  let aiUserStopped = false;

  function maskAiSecret(str) {
    let out = String(str || '')
      .replace(/sk-[a-zA-Z0-9_-]{6,}/g, 'sk-***')
      .replace(/AIza[0-9A-Za-z_-]{16,}/g, 'AIza***')
      .replace(/([?&]key=)[^&\s"']+/gi, '$1***')
      .replace(/(Bearer\s+)[a-zA-Z0-9._-]{8,}/gi, '$1***');
    const curKey = aiApiStore?.customApis?.find((a) => a.id === aiApiStore.activeCustomApiId)?.apiKey;
    if (curKey && curKey.length >= 6) {
      out = out.split(curKey).join('***');
    }
    return out;
  }

  function stopAiGeneration() {
    aiUserStopped = true;
    if (!activeAiGen) return;
    try {
      if (activeAiGen.retryTimer) clearTimeout(activeAiGen.retryTimer);
      if (typeof activeAiGen.cancelRetry === 'function') activeAiGen.cancelRetry();
      if (activeAiGen.type === 'main') {
        const th = getTH();
        if (th && typeof th.stopGenerationById === 'function' && activeAiGen.genId) {
          th.stopGenerationById(activeAiGen.genId);
        }
      } else if (activeAiGen.abortCtrl) {
        activeAiGen.abortCtrl.abort();
      }
      if (typeof activeAiGen.cleanup === 'function') activeAiGen.cleanup();
    } catch {
      // ignore
    }
    activeAiGen = null;
  }

  function isAiRetryableError(err) {
    if (!err || aiUserStopped || err.name === 'AbortError') return false;
    const st = Number(err.status || 0);
    if (st === 400 || st === 401 || st === 403 || st === 404 || st === 422) return false;
    if (st === 408 || st === 429 || st >= 500) return true;
    const msg = String(err.message || err).toLowerCase();
    if (/api key|unauthorized|forbidden|not found|请先|未检测/.test(msg)) return false;
    return /429|500|502|503|504|timeout|failed to fetch|network|空内容|empty/.test(msg);
  }

  async function callMainTavernAi(systemPrompt, userPrompt, onChunk) {
    const th = getTH();
    if (!th || typeof th.generateRaw !== 'function') {
      throw new Error('未检测到 TavernHelper.generateRaw，请确认已启用新版酒馆助手或切换至副 API');
    }
    const genId = 'nnpr_ai_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    let streamed = '';
    const listeners = [];
    const evOn = WIN.eventOn || window.eventOn || (th && th.eventOn);
    const evOff = WIN.eventRemoveListener || window.eventRemoveListener || (th && th.eventRemoveListener);
    const iframeEv = WIN.iframe_events || window.iframe_events || {};
    if (typeof evOn === 'function' && aiApiStore.streamEnabled) {
      // 仅订阅单一流事件（优先 FULLY，仅不支持时回退 INCREMENTALLY），严格校验 id 防串流叠字
      const fullName = iframeEv.STREAM_TOKEN_RECEIVED_FULLY || 'js_stream_token_received_fully';
      const incName = iframeEv.STREAM_TOKEN_RECEIVED_INCREMENTALLY || 'js_stream_token_received_incrementally';
      let subscribed = false;
      const onFull = (text, id) => {
        if (id !== genId) return;
        if (typeof text === 'string' && text.length >= streamed.length) {
          streamed = text;
          if (onChunk) onChunk(streamed);
        }
      };
      try {
        evOn(fullName, onFull);
        listeners.push(() => typeof evOff === 'function' && evOff(fullName, onFull));
        subscribed = true;
      } catch {
        // ignore
      }
      if (!subscribed) {
        const onInc = (delta, id) => {
          if (id !== genId) return;
          if (typeof delta === 'string') {
            streamed += delta;
            if (onChunk) onChunk(streamed);
          }
        };
        try {
          evOn(incName, onInc);
          listeners.push(() => typeof evOff === 'function' && evOff(incName, onInc));
        } catch {
          // ignore
        }
      }
    }
    const cleanup = () => {
      while (listeners.length) {
        try {
          listeners.pop()();
        } catch {
          // ignore
        }
      }
    };
    activeAiGen = { type: 'main', genId, cleanup };
    try {
      const res = await th.generateRaw({
        generation_id: genId,
        ordered_prompts: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        should_stream: Boolean(aiApiStore.streamEnabled),
        should_silence: true,
      });
      const finalText = typeof res === 'string' ? res : res?.text || res?.content || res?.message || streamed;
      if (onChunk && finalText) onChunk(finalText);
      return finalText;
    } finally {
      cleanup();
      if (activeAiGen && activeAiGen.genId === genId) activeAiGen = null;
    }
  }

  async function callCustomOpenAiApi(profile, systemPrompt, userPrompt, onChunk) {
    const abortCtrl = new AbortController();
    activeAiGen = { type: 'custom', abortCtrl };
    const endpoint = String(profile.baseUrl || '').replace(/\/+$/, '') + '/chat/completions';
    const headers = { 'Content-Type': 'application/json' };
    if (profile.apiKey) headers['Authorization'] = 'Bearer ' + String(profile.apiKey).trim();

    const body = {
      model: String(profile.model || '').trim(),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      stream: Boolean(aiApiStore.streamEnabled),
    };
    if (profile.temperature !== '' && profile.temperature != null && !isNaN(Number(profile.temperature))) {
      body.temperature = Number(profile.temperature);
    }
    if (profile.maxTokens && !isNaN(Number(profile.maxTokens))) {
      body.max_tokens = Number(profile.maxTokens);
    }

    try {
      const resp = await WIN.fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: abortCtrl.signal,
      });
      if (!resp.ok) {
        const errText = await resp.text().catch(() => '');
        const e = new Error(`副 API 请求失败 (${resp.status})：${maskAiSecret(errText.slice(0, 180))}`);
        e.status = resp.status;
        throw e;
      }
      const ctype = String(resp.headers?.get('content-type') || '').toLowerCase();
      if (!aiApiStore.streamEnabled || !resp.body || ctype.includes('application/json')) {
        const data = await resp.json();
        const txt = data?.choices?.[0]?.message?.content || '';
        if (onChunk) onChunk(txt);
        return txt;
      }
      const reader = resp.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buf = '';
      let full = '';
      const consumeLine = (line) => {
        const t = line.trim();
        if (!t.startsWith('data:')) return;
        const payload = t.slice(5).trim();
        if (!payload || payload === '[DONE]') return;
        try {
          const parsed = JSON.parse(payload);
          const delta = parsed?.choices?.[0]?.delta?.content || parsed?.choices?.[0]?.message?.content || '';
          if (delta) {
            full += delta;
            if (onChunk) onChunk(full);
          }
        } catch {
          // ignore
        }
      };
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split(/\r?\n/);
        buf = lines.pop() || '';
        for (const line of lines) consumeLine(line);
      }
      buf += decoder.decode();
      if (buf.trim()) {
        for (const line of buf.split(/\r?\n/)) consumeLine(line);
      }
      return full;
    } finally {
      if (activeAiGen && activeAiGen.abortCtrl === abortCtrl) activeAiGen = null;
    }
  }

  async function callPresetStudioAi({ systemPrompt, userPrompt, onChunk, onRetry }) {
    stopAiGeneration();
    aiUserStopped = false;
    const maxRetries = Math.max(0, Math.min(2, Number(aiApiStore.autoRetryCount ?? 2) || 0));
    let lastErr = null;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      if (aiUserStopped) {
        const ae = new Error('已停止生成');
        ae.name = 'AbortError';
        throw ae;
      }
      if (attempt > 0) {
        if (onRetry) onRetry(attempt, maxRetries);
        await new Promise((resolve, reject) => {
          const t = setTimeout(resolve, attempt === 1 ? 1800 : 3000);
          activeAiGen = {
            type: 'retry',
            retryTimer: t,
            cancelRetry: () => {
              clearTimeout(t);
              const ae = new Error('已停止生成');
              ae.name = 'AbortError';
              reject(ae);
            },
          };
        });
        if (aiUserStopped) {
          const ae = new Error('已停止生成');
          ae.name = 'AbortError';
          throw ae;
        }
      }
      try {
        let out = '';
        if (aiApiStore.apiMode === 'custom') {
          const prof = aiApiStore.customApis.find((a) => a.id === aiApiStore.activeCustomApiId);
          if (!prof || !prof.baseUrl || !prof.model) {
            throw new Error('请先在下方「主/副 API 设置」中保存并选中一个完整的副 API 配置');
          }
          out = await callCustomOpenAiApi(prof, systemPrompt, userPrompt, onChunk);
        } else {
          out = await callMainTavernAi(systemPrompt, userPrompt, onChunk);
        }
        if (!String(out || '').trim()) throw new Error('模型返回了空内容 (empty response)');
        return out;
      } catch (err) {
        lastErr = err;
        if (attempt < maxRetries && isAiRetryableError(err)) continue;
        throw err;
      }
    }
    throw lastErr || new Error('生成失败');
  }

  async function fetchAiCustomModels(baseUrl, apiKey) {
    const cleanUrl = String(baseUrl || '').trim().replace(/\/+$/, '');
    if (!cleanUrl) throw new Error('请先填写 Base URL');
    const headers = {};
    if (apiKey) headers['Authorization'] = 'Bearer ' + String(apiKey).trim();
    try {
      const resp = await WIN.fetch(cleanUrl + '/models', { headers });
      if (resp.ok) {
        const data = await resp.json();
        const arr = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
        const ids = arr.map((m) => (typeof m === 'string' ? m : m.id)).filter(Boolean).sort();
        if (ids.length) return ids;
      }
    } catch {
      // fallback
    }
    const th = getTH();
    if (th && typeof th.getModelList === 'function') {
      const res = await th.getModelList({ apiurl: cleanUrl, key: apiKey || '' });
      if (Array.isArray(res) && res.length) return res.map((x) => (typeof x === 'string' ? x : x.id || String(x)));
    }
    throw new Error('拉取模型失败，请检查 Base URL / API Key 或手动填写模型名');
  }

  function parseAiGeneratedPromptCards(rawText, opts = {}) {
    const text = String(rawText || '').trim();
    if (!text) return [];
    const cards = [];
    const re = /===PROMPT_START===([\s\S]*?)===PROMPT_END===/g;
    let m;
    while ((m = re.exec(text)) !== null) {
      const block = m[1].trim();
      const cIdx = block.search(/^CONTENT\s*[:：]/im);
      const header = cIdx >= 0 ? block.slice(0, cIdx) : block;
      const content =
        cIdx >= 0
          ? block.slice(cIdx).replace(/^CONTENT\s*[:：]\s*\r?\n?/i, '').trim()
          : block.replace(/^(NAME|GROUP|分组|柏宝箱分组|ROLE|POSITION|DEPTH|ORDER|ENABLED)\s*[:：].*$/gim, '').trim();
      if (!content) continue;
      const nameM = header.match(/^NAME\s*[:：]\s*(.+)$/im);
      const grpM = header.match(/^(?:GROUP|分组|柏宝箱分组)\s*[:：]\s*(.+)$/im);
      const roleM = header.match(/^ROLE\s*[:：]\s*(system|user|assistant)/im);
      const posM = header.match(/^POSITION\s*[:：]\s*(relative|in_chat)/im);
      const depthM = header.match(/^DEPTH\s*[:：]\s*(-?\d+)/im);
      const orderM = header.match(/^ORDER\s*[:：]\s*(-?\d+)/im);
      const enM = header.match(/^ENABLED\s*[:：]\s*(true|false)/im);
      const rawGrp = grpM ? grpM[1].trim().replace(/^[「【\[<《]+|[」】\]>》]+$/g, '').trim() : '';
      const suggestedGroup = /^(?:无|不分组|none|null|-)$/i.test(rawGrp) ? '' : rawGrp;
      const hasExplicitDepth = Boolean(depthM && Number.isFinite(Number(depthM[1])));
      const hasExplicitOrder = Boolean(orderM && Number.isFinite(Number(orderM[1])));
      const parsedDepth = hasExplicitDepth ? Number(depthM[1]) : 4;
      const parsedOrder = hasExplicitOrder ? Number(orderM[1]) : 100;
      cards.push({
        id: 'aic_' + Date.now().toString(36) + '_' + cards.length,
        selected: true,
        name: nameM ? nameM[1].trim() : `AI 生成条目 ${cards.length + 1}`,
        suggestedGroup,
        role: roleM ? roleM[1].toLowerCase() : 'system',
        posType: posM ? posM[1].toLowerCase() : 'relative',
        depth: parsedDepth,
        order: parsedOrder,
        hasExplicitRole: Boolean(roleM),
        hasExplicitPos: Boolean(posM),
        hasExplicitDepth,
        hasExplicitOrder,
        enabled: enM ? enM[1].toLowerCase() !== 'false' : true,
        content,
      });
    }
    if (cards.length > 0) return cards;
    if (opts && opts.fallbackToRaw === false) return [];
    // 兜底：当模型未严格输出边界时，整体作为 1 张卡片方便编辑写回
    return [
      {
        id: 'aic_' + Date.now().toString(36) + '_0',
        selected: true,
        name: 'AI 改写结果',
        role: 'system',
        posType: 'relative',
        depth: 4,
        order: 100,
        enabled: true,
        content: text,
      },
    ];
  }

  async function runPresetAiStudio() {
    if (state.aiIsGenerating) return;
    const picked = state.prompts.filter((p) => state.aiSelectedIds.has(getPromptId(p)));
    const refPicked = state.aiRefPreset
      ? state.aiRefPrompts.filter((p) => state.aiRefSelectedIds.has(getPromptId(p)))
      : [];
    const extra = String(state.aiExtraSourceText || '').trim();
    const inst = String(state.aiInstruction || '').trim();
    if (picked.length === 0 && refPicked.length === 0 && !extra && !inst) {
      notify('请先勾选当前预设或参考预设的条目，或粘贴原文 / 填写需求', 'warning');
      return;
    }

    const modeDescMap = {
      split: '【任务：自动拆分预设条目】请把提供的长提示词或杂糅条目，按逻辑主题拆分成多条职责单一、结构清晰、可直接放进 SillyTavern 预设的独立条目。',
      refine: '【任务：精修与完善预设条目】请根据用户的要求优化、润色、去冗余或完善所选条目的指令表达，保留核心意图与约束，不要擅自丢弃关键规则。',
      add: '【任务：参考现有条目风格新增配套条目】请贴合所选条目的写法风格与结构，按用户要求创作新的配套预设条目。',
      audit: '【任务：排查冲突并输出瘦身版】先简短说明各条指令间是否有冲突或重复（可放在首条说明或直接修正），再把精简合并、消除冲突后的最终条目按标准格式输出。',
    };

    const countHint =
      Number(state.aiTargetCount) > 0
        ? `请严格输出 **${Number(state.aiTargetCount)} 条** 独立条目。`
        : '条数由你根据内容自然拆分/规划（保持每条主题聚焦）。';

    const systemPrompt = `你是精通 SillyTavern 对话补全预设（Chat Completion Preset）提示词工程的专家。
${modeDescMap[state.aiMode] || modeDescMap.split}
${countHint}
严禁改动模型采样参数（如 temperature / top_p），只输出提示词条目本身，不要寒暄或多余解释。

【输出格式（严格遵守）】每条条目必须用以下边界完整包裹，方便插件自动拆成独立卡片写入预设：
===PROMPT_START===
NAME: <简短清晰的条目标题>
ROLE: <system 或 user 或 assistant>
POSITION: <relative 或 in_chat>
DEPTH: <整数，仅 in_chat 时生效，默认 4>
ORDER: <整数，仅 in_chat 时生效，默认 100>
ENABLED: <true 或 false>
CONTENT:
<该条目的完整提示词正文>
===PROMPT_END===`;

    const userParts = [];
    if (refPicked.length > 0 && state.aiRefPreset) {
      userParts.push(`【外部参考预设「${state.aiRefPreset}」中选中的参考范例/版本（共 ${refPicked.length} 条，请参考其写法、结构或风格）】\n${formatPromptsToTxt(refPicked)}`);
    }
    if (picked.length > 0) {
      userParts.push(`【当前预设「${state.currentPreset}」中选中的待改/参考条目（共 ${picked.length} 条）】\n${formatPromptsToTxt(picked)}`);
    }
    if (extra) userParts.push(`【额外粘贴的原文/草稿】\n${extra}`);
    if (inst) userParts.push(`【我的具体修改/拆分/新增要求】\n${inst}`);
    if (state.store.aiAttachSharedBanned && state.store.syncSharedBanned) {
      const sharedBanned = getActiveSharedBannedWords().trim();
      if (sharedBanned) {
        userParts.push(`【全家桶共享禁词/去 AI 味参考约束（编写正文示例或文风约束时避免触发这些套话）】\n${sharedBanned.slice(0, 1800)}`);
      }
    }

    state.aiIsGenerating = true;
    state.aiRetryStatus = '';
    state.aiLastError = '';
    state.aiRawOutput = '';
    state.aiCards = [];
    renderModalContent(false);

    try {
      const result = await callPresetStudioAi({
        systemPrompt,
        userPrompt: userParts.join('\n\n'),
        onChunk: (txt) => {
          state.aiRetryStatus = '';
          state.aiRawOutput = txt;
          const el = DOC.querySelector(`#${ROOT_ID} #nnpr-ai-raw-output`);
          if (el) {
            el.value = txt;
            el.scrollTop = el.scrollHeight;
          }
        },
        onRetry: (attempt, maxR) => {
          state.aiRetryStatus = `网络波动，正在自动重试 (${attempt}/${maxR})...`;
          renderModalContent(true);
        },
      });
      state.aiRawOutput = String(result || state.aiRawOutput || '').trim();
      state.aiCards = parseAiGeneratedPromptCards(state.aiRawOutput);
      notify(`生成完成，已自动拆分为 ${state.aiCards.length} 条预设卡片`, 'success');
    } catch (err) {
      if (err && err.name === 'AbortError') {
        notify('已停止生成', 'info');
      } else {
        state.aiLastError = maskAiSecret(err?.message || String(err));
        notify(`AI 生成失败：${state.aiLastError}`, 'error');
      }
    } finally {
      state.aiIsGenerating = false;
      state.aiRetryStatus = '';
      renderModalContent(false);
    }
  }

  async function writeAiCardsToPreset(onlyIdx = -1) {
    const chosen =
      onlyIdx >= 0
        ? state.aiCards[onlyIdx]
          ? [state.aiCards[onlyIdx]]
          : []
        : state.aiCards.filter((c) => c.selected);
    if (chosen.length === 0) {
      notify('请先勾选至少 1 条要写入的卡片', 'warning');
      return;
    }
    const targetPreset = state.aiWriteTargetPreset || state.currentPreset;
    if (!targetPreset) {
      notify('未指定目标预设', 'warning');
      return;
    }
    if (state.aiWriteBaiBaiChoice === 'new' && !state.aiWriteBaiBaiNewName.trim()) {
      notify('请填写要新建的柏宝箱分组文件夹名称', 'warning');
      return;
    }

    const writeMode = state.aiWriteMode || 'keep_new';
    const versionTag = String(state.aiVersionTag || '').trim();
    if (writeMode === 'overwrite') {
      const ok = WIN.confirm(
        `确定按「覆盖原条目」写入「${targetPreset}」吗？\n\n同名（或匹配的）旧条目正文会被替换为新版，但插件会自动把修改前的旧正文保存到「🕒 历史记录」，随时可一键恢复。`
      );
      if (!ok) return;
    }

    await preloadBaiBaiGroupsForPresets([targetPreset]);
    const grpSpec = resolveBaiBaiChoiceToSpec(state.aiWriteBaiBaiChoice, state.aiWriteBaiBaiNewName, targetPreset);
    const grpMemberIds = getGroupMemberIdSet(targetPreset, grpSpec);
    const insertedIds = [];
    const historyItems = [];
    let overwrittenCount = 0;
    let createdCount = 0;

    // 当仅选了 1 条原条目且卡片只有 1 条时，可作为覆盖/紧邻定位锚点
    const singleSelectedOrigId =
      targetPreset === state.currentPreset && state.aiSelectedIds.size === 1
        ? Array.from(state.aiSelectedIds)[0]
        : '';

    const findMatchIndex = (cur, cardName, cardIdx) => {
      const cleanName = String(cardName || '').trim().toLowerCase();
      if (cleanName) {
        const exactIdx = cur.findIndex((p) => String(p.name || '').trim().toLowerCase() === cleanName);
        if (exactIdx >= 0) return exactIdx;
      }
      if (chosen.length === 1 && singleSelectedOrigId) {
        return cur.findIndex((p) => getPromptId(p) === singleSelectedOrigId);
      }
      if (cardIdx === 0 && singleSelectedOrigId) {
        return cur.findIndex((p) => getPromptId(p) === singleSelectedOrigId);
      }
      return -1;
    };

    try {
      await PR.updatePrompts(
        targetPreset,
        (list) => {
          let cur = list.slice();
          chosen.forEach((card, cardIdx) => {
            const baseName = (card.name || 'AI 生成条目').trim();
            const matchIdx = findMatchIndex(cur, baseName, cardIdx);

            const toNumOr = (v, fb) => (v !== '' && v != null && Number.isFinite(Number(v)) ? Number(v) : fb);
            if (writeMode === 'overwrite' && matchIdx >= 0 && !isPlaceholderPrompt(cur[matchIdx])) {
              const targetItem = cur[matchIdx];
              const pid = getPromptId(targetItem);
              const beforeContent = String(targetItem.content || '');
              const beforeName = String(targetItem.name || '');
              const beforeRole = getPromptRole(targetItem);
              const beforePos = getPromptPositionInfo(targetItem);
              const beforeEnabled = Boolean(targetItem.enabled);
              const nextDepth = toNumOr(card.depth, 4);
              const nextOrder = toNumOr(card.order, 100);
              targetItem.name = baseName || beforeName;
              targetItem.content = card.content || '';
              targetItem.enabled = card.enabled !== false;
              targetItem.role = ['system', 'user', 'assistant'].includes(card.role) ? card.role : beforeRole;
              applyPromptPosition(targetItem, {
                type: card.posType === 'in_chat' ? 'in_chat' : 'relative',
                depth: nextDepth,
                order: nextOrder,
              });
              overwrittenCount++;
              if (grpSpec.mode !== 'none') insertedIds.push(pid);
              historyItems.push({
                action: 'overwritten',
                promptId: pid,
                name: targetItem.name,
                beforeName,
                beforeContent,
                beforeRole,
                beforePos,
                beforeEnabled,
                afterContent: targetItem.content,
                role: targetItem.role,
                posType: card.posType === 'in_chat' ? 'in_chat' : 'relative',
                depth: nextDepth,
                order: nextOrder,
                enabled: targetItem.enabled,
              });
              return;
            }

            // 保留原版 + 新增修改版 / 写类似内容
            let finalName = baseName;
            if (writeMode === 'keep_new' && versionTag && !finalName.includes(versionTag)) {
              finalName = `${finalName} · ${versionTag}`;
            }
            const newId = genUniquePromptId(cur);
            const item = {
              id: newId,
              identifier: newId,
              name: finalName,
              enabled: card.enabled !== false,
              role: ['system', 'user', 'assistant'].includes(card.role) ? card.role : 'system',
              content: card.content || '',
            };
            const nextDepth = toNumOr(card.depth, 4);
            const nextOrder = toNumOr(card.order, 100);
            applyPromptPosition(item, {
              type: card.posType === 'in_chat' ? 'in_chat' : 'relative',
              depth: nextDepth,
              order: nextOrder,
            });

            if (grpMemberIds.size > 0) {
              let lastIdx = -1;
              for (let i = 0; i < cur.length; i++) {
                if (grpMemberIds.has(getPromptId(cur[i]))) lastIdx = i;
              }
              if (lastIdx >= 0) cur.splice(lastIdx + 1, 0, item);
              else cur.push(item);
            } else if (writeMode === 'keep_new' && matchIdx >= 0) {
              cur.splice(matchIdx + 1, 0, item);
            } else {
              cur.push(item);
            }
            insertedIds.push(newId);
            grpMemberIds.add(newId);
            createdCount++;
            historyItems.push({
              action: 'created',
              promptId: newId,
              name: finalName,
              beforeName: null,
              beforeContent: null,
              afterContent: item.content,
              role: item.role,
              posType: card.posType === 'in_chat' ? 'in_chat' : 'relative',
              depth: nextDepth,
              order: nextOrder,
              enabled: item.enabled,
            });
          });
          return cur;
        },
        { deferRefresh: grpSpec.mode !== 'none' }
      );

      let groupedName = '';
      if (insertedIds.length > 0 && grpSpec.mode !== 'none') {
        groupedName = (await assignPromptsToBaiBaiGroup(targetPreset, insertedIds, grpSpec)) || '';
      }

      // 自动写入本地历史修改记录（绝不含任何 API Key）
      if (historyItems.length > 0) {
        pushAiHistoryRecord({
          targetPreset,
          refPreset: state.aiRefPreset || '',
          mode: state.aiMode,
          writeMode,
          folderName: groupedName || '',
          instruction: String(state.aiInstruction || '').trim().slice(0, 160),
          items: historyItems,
        });
      }

      const modeLabel =
        overwrittenCount > 0 && createdCount > 0
          ? `覆盖 ${overwrittenCount} 条、新增 ${createdCount} 条`
          : overwrittenCount > 0
          ? `覆盖更新 ${overwrittenCount} 条（旧版已存历史记录）`
          : `新增 ${createdCount} 条（原版已保留）`;
      notify(
        groupedName
          ? `已在「${targetPreset}」${modeLabel}，并放入柏宝箱分组「${groupedName}」底部`
          : `已在「${targetPreset}」${modeLabel}`,
        'success'
      );
      if (targetPreset === state.currentPreset) await refreshCurrentPreset(true);
      else renderModalContent(true);
    } catch (err) {
      notify(`写入预设失败：${err.message}`, 'error');
    }
  }

  async function restoreAiHistoryRecord(recordId, mode = 'rollback') {
    const rec = aiHistoryStore.find((r) => r.id === recordId);
    if (!rec || !Array.isArray(rec.items) || rec.items.length === 0) return;
    const targetPreset = rec.targetPreset || state.currentPreset;
    if (!targetPreset) {
      notify('无法确定目标预设', 'warning');
      return;
    }

    if (mode === 'rollback') {
      const overwrites = rec.items.filter((it) => it.action === 'overwritten' && it.beforeContent !== null);
      if (overwrites.length === 0) {
        notify('这条记录是纯新增条目，没有被覆盖的旧版正文', 'info');
        return;
      }
      const ok = WIN.confirm(`确定把「${targetPreset}」里这 ${overwrites.length} 条恢复为修改前的旧版正文吗？`);
      if (!ok) return;
      try {
        let restored = 0;
        await PR.updatePrompts(targetPreset, (list) => {
          const cur = list.slice();
          for (const it of overwrites) {
            const idx = cur.findIndex(
              (p) => getPromptId(p) === it.promptId || String(p.name || '').trim() === String(it.name || '').trim()
            );
            if (idx >= 0) {
              cur[idx].content = it.beforeContent;
              if (it.beforeName) cur[idx].name = it.beforeName;
              if (it.beforeRole && ['system', 'user', 'assistant'].includes(it.beforeRole)) cur[idx].role = it.beforeRole;
              if (it.beforePos && typeof it.beforePos === 'object') applyPromptPosition(cur[idx], it.beforePos);
              if (typeof it.beforeEnabled === 'boolean') cur[idx].enabled = it.beforeEnabled;
              restored++;
            }
          }
          return cur;
        });
        notify(`已恢复 ${restored} 条修改前的旧版正文`, 'success');
        if (targetPreset === state.currentPreset) await refreshCurrentPreset(true);
      } catch (err) {
        notify(`恢复失败：${err.message}`, 'error');
      }
    } else if (mode === 'reapply') {
      const ok = WIN.confirm(`确定把这条历史记录里的 ${rec.items.length} 条新版内容再次新增写入「${targetPreset}」吗？（不会覆盖现有条目）`);
      if (!ok) return;
      try {
        await PR.updatePrompts(targetPreset, (list) => {
          const cur = list.slice();
          for (const it of rec.items) {
            const newId = genUniquePromptId(cur);
            const item = {
              id: newId,
              identifier: newId,
              name: `${it.name || '历史条目'} · 恢复版`,
              enabled: it.enabled !== false,
              role: ['system', 'user', 'assistant'].includes(it.role) ? it.role : 'system',
              content: it.afterContent || '',
            };
            const toNumOr = (v, fb) => (v !== '' && v != null && Number.isFinite(Number(v)) ? Number(v) : fb);
            applyPromptPosition(item, {
              type: it.posType === 'in_chat' ? 'in_chat' : 'relative',
              depth: toNumOr(it.depth, 4),
              order: toNumOr(it.order, 100),
            });
            cur.push(item);
          }
          return cur;
        });
        notify(`已将 ${rec.items.length} 条历史记录作为新副本写入「${targetPreset}」`, 'success');
        if (targetPreset === state.currentPreset) await refreshCurrentPreset(true);
      } catch (err) {
        notify(`重新写入失败：${err.message}`, 'error');
      }
    }
  }

  // ===== 柏宝箱（ST-BaiBai-Tools）预设分组与收藏兼容层 =====
  // 绝不修改柏宝箱的数据或酒馆原生 DOM，只读识别分组与星标收藏
  function detectBaiBaiPresetGroups(presetName, prompts) {
    const result = {
      detected: false,
      sourceLabel: '',
      groups: [], // [{ id, name, promptIds: string[] }]
      favorites: new Set(),
    };

    const promptIdSet = new Set((prompts || []).map(getPromptId));
    const addFavoriteIds = (arr) => {
      if (!Array.isArray(arr)) return;
      arr.forEach((v) => {
        const s = typeof v === 'string' ? v : getPromptId(v);
        if (s && promptIdSet.has(s)) result.favorites.add(s);
      });
    };

    const extractGroupsFromNode = (node, label) => {
      if (!node || typeof node !== 'object') return false;
      // 1) 检查收藏字段
      const favKeys = ['favorites', 'favoritePrompts', 'starred', 'starredPrompts', 'presetFavorites'];
      for (const fk of favKeys) {
        const fv = node[fk];
        if (Array.isArray(fv)) addFavoriteIds(fv);
        else if (fv && typeof fv === 'object' && Array.isArray(fv[presetName])) addFavoriteIds(fv[presetName]);
      }

      // 2) 检查按预设名索引的分组对象或数组
      const groupKeys = ['presetGroups', 'promptGroups', 'groups', 'preset_groups', 'prompt_groups'];
      for (const gk of groupKeys) {
        const gv = node[gk];
        if (!gv) continue;
        const target = Array.isArray(gv)
          ? gv
          : gv[presetName] || gv.byPreset?.[presetName] || gv.presets?.[presetName] || null;
        if (Array.isArray(target) && target.length > 0) {
          const parsed = [];
          target.forEach((g, idx) => {
            if (!g || typeof g !== 'object') return;
            const rawIds = g.promptIds || g.ids || g.items || g.identifiers || g.prompts || [];
            if (!Array.isArray(rawIds)) return;
            const validIds = rawIds.map((x) => (typeof x === 'string' ? x : getPromptId(x))).filter((id) => promptIdSet.has(id));
            if (validIds.length > 0 || g.name || g.title) {
              parsed.push({
                id: String(g.id || `bb_${idx}`),
                name: String(g.name || g.title || `分组 ${idx + 1}`),
                promptIds: validIds,
              });
            }
          });
          if (parsed.length > 0) {
            result.detected = true;
            result.sourceLabel = label;
            result.groups = parsed;
            return true;
          }
        } else if (target && typeof target === 'object' && !Array.isArray(target)) {
          // 可能是 { [promptId]: groupName } 或 { [groupName]: [promptId...] }
          const entries = Object.entries(target);
          if (entries.length > 0) {
            if (entries.every(([, v]) => Array.isArray(v))) {
              const parsed = entries
                .map(([gName, arr], idx) => ({
                  id: `bb_map_${idx}`,
                  name: gName,
                  promptIds: arr.map(String).filter((id) => promptIdSet.has(id)),
                }))
                .filter((g) => g.promptIds.length > 0);
              if (parsed.length > 0) {
                result.detected = true;
                result.sourceLabel = label;
                result.groups = parsed;
                return true;
              }
            } else if (entries.some(([k, v]) => promptIdSet.has(k) && typeof v === 'string')) {
              const mapByName = new Map();
              for (const [pid, gName] of entries) {
                if (!promptIdSet.has(pid) || typeof gName !== 'string' || !gName.trim()) continue;
                if (!mapByName.has(gName)) mapByName.set(gName, []);
                mapByName.get(gName).push(pid);
              }
              if (mapByName.size > 0) {
                result.detected = true;
                result.sourceLabel = label;
                result.groups = Array.from(mapByName.entries()).map(([gName, ids], idx) => ({
                  id: `bb_rev_${idx}`,
                  name: gName,
                  promptIds: ids,
                }));
                return true;
              }
            }
          }
        }
      }
      return false;
    };

    try {
      // 0. 优先读取柏宝箱官方标准结构：preset.extensions.baibaiToolkit.presetPromptGroups
      const cached = state.baibaiGroupsCache[presetName];
      const liveSync = getPresetExtensionsBaiBaiSync(presetName);
      const liveHasBB = liveSync && (liveSync.state.groups.length > 0 || (Array.isArray(liveSync.favorites) && liveSync.favorites.length > 0));
      const cachedHasBB = cached && ((Array.isArray(cached.groups) && cached.groups.length > 0) || (Array.isArray(cached.favorites) && cached.favorites.length > 0));
      const exactBB = liveHasBB
        ? { groups: liveSync.state.groups, prompts: liveSync.state.prompts, favorites: liveSync.favorites }
        : cachedHasBB
        ? cached
        : null;
      if (exactBB) {
        addFavoriteIds(exactBB.favorites || []);
        const byGroupId = new Map();
        exactBB.groups.forEach((g) => byGroupId.set(g.id, []));
        for (const [pid, meta] of Object.entries(exactBB.prompts || {})) {
          if (!promptIdSet.has(pid)) continue;
          const gid = meta && meta.groupId;
          if (gid && byGroupId.has(gid)) byGroupId.get(gid).push(pid);
        }
        result.detected = true;
        result.sourceLabel = '柏宝箱预设分组';
        result.groups = exactBB.groups.map((g) => ({
          id: g.id,
          name: g.name,
          promptIds: byGroupId.get(g.id) || [],
        }));
        return result;
      }

      // A. 从酒馆 extension_settings 只读探测柏宝箱配置
      const ctx = getSTContext();
      const extSettings = ctx?.extensionSettings || WIN.extension_settings || {};
      for (const [k, v] of Object.entries(extSettings)) {
        if (!/baibai|bai_bai|bb_tools|preset.?group/i.test(k)) continue;
        if (extractGroupsFromNode(v, '柏宝箱配置')) break;
        if (v && typeof v === 'object' && v.preset && extractGroupsFromNode(v.preset, '柏宝箱配置')) break;
      }

      // B. 从 localStorage 只读探测柏宝箱缓存键
      if (!result.detected) {
        for (let i = 0; i < WIN.localStorage.length; i++) {
          const lk = WIN.localStorage.key(i);
          if (!lk || lk.startsWith('nnpr_') || lk.startsWith('nnwb_')) continue;
          if (!/baibai|bai.?bai|st.?bb|preset.?group/i.test(lk)) continue;
          try {
            const raw = WIN.localStorage.getItem(lk);
            if (!raw || raw.length > 1024 * 1024) continue;
            const parsed = JSON.parse(raw);
            if (extractGroupsFromNode(parsed, '柏宝箱分组')) break;
          } catch {
            // ignore non-JSON
          }
        }
      }
    } catch {
      // ignore read-only probe errors
    }

    // C. 若未读到外部分组配置，但预设里本身有常见的分组分隔条（如 === xxx === / ─── xxx ─── / 【xxx】且无正文），自动按分隔条折叠分组
    if (!result.detected && Array.isArray(prompts) && prompts.length > 0) {
      const dividerRe = /^([=＝\-—─━★☆◆◇■□●○✦✧•·]{2,}\s*.+?\s*[=＝\-—─━★☆◆◇■□●○✦✧•·]{0,}|【[^】]{1,24}】|\[[^\]]{1,24}\]|📁\s*.+)$/;
      const autoGroups = [];
      let currentGrp = null;
      let dividerCount = 0;

      for (const p of prompts) {
        const name = (p.name || '').trim();
        const content = (p.content || '').trim();
        const isDiv = !isProtectedPrompt(p) && !content && name && dividerRe.test(name);
        if (isDiv) {
          dividerCount++;
          currentGrp = {
            id: `div_${getPromptId(p)}`,
            name: name.replace(/^[=＝\-—─━★☆◆◇■□●○✦✧•·\s]+|[=＝\-—─━★☆◆◇■□●○✦✧•·\s]+$/g, '') || name,
            promptIds: [getPromptId(p)],
          };
          autoGroups.push(currentGrp);
        } else if (currentGrp) {
          currentGrp.promptIds.push(getPromptId(p));
        }
      }
      if (dividerCount >= 2) {
        result.detected = true;
        result.sourceLabel = '预设分隔条自动分组';
        result.groups = autoGroups;
      }
    }
    if (result.groups.length > 0 || result.favorites.size > 0) {
      result.detected = true;
      if (!result.sourceLabel && result.favorites.size > 0) result.sourceLabel = '柏宝箱星标收藏';
    }

    return result;
  }

  function refreshPresetsLite() {
    const allNames = PR.getAllNames().slice().sort((a, b) => a.localeCompare(b, 'zh-CN'));
    state.allNames = allNames;
    state.loadedPresetName = PR.getLoadedName();
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 轻量估算 Token（中文约 0.7 token/字，英文与符号约 0.27 token/字符）
  function estimateTokens(text) {
    const str = String(text || '');
    if (!str) return 0;
    let cjk = 0;
    let other = 0;
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (
        (code >= 0x4e00 && code <= 0x9fff) ||
        (code >= 0x3400 && code <= 0x4dbf) ||
        (code >= 0x3000 && code <= 0x303f) ||
        (code >= 0xff00 && code <= 0xffef)
      ) {
        cjk++;
      } else {
        other++;
      }
    }
    return Math.max(1, Math.ceil(cjk * 0.7 + other / 3.7));
  }

  function getPresetTokenStats(prompts) {
    let enabledTokens = 0;
    let totalTokens = 0;
    for (const p of prompts || []) {
      const t = estimateTokens(p.content || '');
      totalTokens += t;
      if (p.enabled) enabledTokens += t;
    }
    return { enabledTokens, totalTokens };
  }

  function isFavoritePreset(presetName) {
    return Array.isArray(state.store.favorites) && state.store.favorites.includes(presetName);
  }

  function toggleFavoritePreset(presetName) {
    if (!Array.isArray(state.store.favorites)) state.store.favorites = [];
    const idx = state.store.favorites.indexOf(presetName);
    if (idx >= 0) {
      state.store.favorites.splice(idx, 1);
      notify(`已取消收藏「${presetName}」`, 'info');
    } else {
      state.store.favorites.unshift(presetName);
      notify(`已收藏「${presetName}」`, 'success');
    }
    saveStore();
    renderModalContent(true);
  }

  function moveFavoritePreset(presetName, direction) {
    if (!Array.isArray(state.store.favorites)) return;
    const allSet = new Set(state.allNames);
    state.store.favorites = state.store.favorites.filter((n) => allSet.has(n));
    const idx = state.store.favorites.indexOf(presetName);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= state.store.favorites.length) return;
    const [item] = state.store.favorites.splice(idx, 1);
    state.store.favorites.splice(targetIdx, 0, item);
    saveStore();
    renderModalContent(true);
  }

  // ===== 当前聊天 / 角色卡上下文 & 上次聊天快照 =====
  function getCurrentChatContextInfo() {
    try {
      const ctx = getSTContext();
      if (!ctx) return { chatKey: '', charKey: '', charName: '', chatLabel: '' };
      const rawChatId =
        (typeof ctx.getCurrentChatId === 'function' ? ctx.getCurrentChatId() : '') ||
        ctx.chatId ||
        '';
      const curCharObj = ctx.characters?.[ctx.characterId] || null;
      const charKey = curCharObj?.avatar || ctx.name2 || '';
      const charName = ctx.name2 || curCharObj?.name || '';
      const chatKey = rawChatId ? `${charKey || 'chat'}::${rawChatId}` : '';
      return {
        chatKey,
        charKey,
        charName: charName || '当前角色',
        chatLabel: rawChatId ? String(rawChatId).slice(0, 28) : '',
      };
    } catch {
      return { chatKey: '', charKey: '', charName: '', chatLabel: '' };
    }
  }

  function bindCurrentStateToScope(scopeType, subId = null) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const info = getCurrentChatContextInfo();
    const key = scopeType === 'chat' ? info.chatKey : info.charKey;
    if (!key) {
      notify(scopeType === 'chat' ? '未检测到当前聊天记录' : '未检测到当前角色卡', 'warning');
      return;
    }
    const pData = getPresetStoreData(presetName);
    const map = scopeType === 'chat' ? pData.chatBindings : pData.charBindings;

    if (subId) {
      const sub = pData.subPresets.find((s) => s.id === subId);
      if (!sub) return;
      map[key] = {
        type: 'subpreset',
        subId: sub.id,
        label: sub.name,
        updatedAt: Date.now(),
      };
      saveStore();
      notify(`已将子方案「${sub.name}」绑定到${scopeType === 'chat' ? '当前聊天' : `角色「${info.charName}」`}`, 'success');
      renderModalContent(true);
      return;
    }

    const enabledIds = state.prompts.filter((p) => p.enabled).map(getPromptId);
    map[key] = {
      type: 'snapshot',
      enabledIds,
      label: `当前开关快照（${enabledIds.length}条）`,
      updatedAt: Date.now(),
    };
    saveStore();
    notify(`已保存当前开关状态并绑定到${scopeType === 'chat' ? '当前聊天' : `角色「${info.charName}」`}`, 'success');
    renderModalContent(true);
  }

  function unbindScope(scopeType) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const info = getCurrentChatContextInfo();
    const key = scopeType === 'chat' ? info.chatKey : info.charKey;
    if (!key) return;
    const pData = getPresetStoreData(presetName);
    const map = scopeType === 'chat' ? pData.chatBindings : pData.charBindings;
    delete map[key];
    saveStore();
    notify(`已解除${scopeType === 'chat' ? '当前聊天' : '当前角色'}绑定`, 'info');
    renderModalContent(true);
  }

  async function applyEnabledIdsSnapshot(enabledIds, labelText = '快照') {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const pData = getPresetStoreData(presetName);
    const lockedSet = new Set(pData.lockedIds);
    const onSet = new Set((enabledIds || []).map(String));
    let changed = 0;

    try {
      let finalList = [];
      await PR.updatePrompts(presetName, (list) => {
        const nextList = list.map((p) => {
          const pid = getPromptId(p);
          let nextOn = onSet.has(pid);
          if (!nextOn && lockedSet.has(pid) && p.enabled) nextOn = true;
          if (Boolean(p.enabled) !== nextOn) changed++;
          return { ...p, enabled: nextOn };
        });
        finalList = nextList;
        return nextList;
      });

      syncFolderMutedAfterBulkChange(pData, finalList);
      notify(`已恢复${labelText}（变更 ${changed} 条）`, 'success');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`恢复失败：${err.message}`, 'error');
    }
  }

  function syncFolderMutedAfterBulkChange(pData, finalList) {
    const enabledMap = new Map(finalList.map((p) => [getPromptId(p), Boolean(p.enabled)]));
    let touched = false;
    for (const f of pData.folders || []) {
      const ids = Array.isArray(f.ids) ? f.ids.filter((id) => enabledMap.has(id)) : [];
      if (ids.length === 0) continue;
      const anyOn = ids.some((id) => enabledMap.get(id));
      const nextMuted = !anyOn;
      if (Boolean(f.muted) !== nextMuted || (f.savedStates && Object.keys(f.savedStates).length > 0)) {
        f.muted = nextMuted;
        f.savedStates = {};
        touched = true;
      }
    }
    if (touched) saveStore();
  }

  async function restoreScopeBinding(scopeType) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const info = getCurrentChatContextInfo();
    const key = scopeType === 'chat' ? info.chatKey : info.charKey;
    const pData = getPresetStoreData(presetName);
    const binding = (scopeType === 'chat' ? pData.chatBindings : pData.charBindings)[key];
    if (!binding) return;

    if (binding.type === 'subpreset' && binding.subId) {
      const exists = pData.subPresets.some((s) => s.id === binding.subId);
      if (exists) {
        await applySubPreset(binding.subId);
        return;
      }
      notify('绑定的子方案已被删除', 'warning');
      return;
    }
    await applyEnabledIdsSnapshot(binding.enabledIds || [], binding.label || '绑定快照');
  }

  async function captureLastChatSnapshotForLoadedPreset() {
    try {
      const loaded = PR.getLoadedName();
      if (!loaded) return;
      const info = getCurrentChatContextInfo();
      const prompts = await PR.getPrompts(loaded);
      const enabledIds = prompts.filter((p) => p.enabled).map(getPromptId);
      const pData = getPresetStoreData(loaded);
      pData.lastChatSnapshot = {
        chatKey: info.chatKey,
        charName: info.charName,
        enabledIds,
        savedAt: Date.now(),
      };
      saveStore();
    } catch {
      // ignore
    }
  }

  function genUniquePromptId(existingPrompts, preferredId = '') {
    const used = new Set((existingPrompts || []).map(getPromptId));
    if (preferredId && !used.has(preferredId) && !SYSTEM_PROMPT_IDS.has(preferredId) && !PLACEHOLDER_PROMPT_IDS.has(preferredId)) {
      return preferredId;
    }
    let candidate = `nnpr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    while (used.has(candidate)) {
      candidate = `nnpr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    }
    return candidate;
  }

  function clonePromptForTarget(prompt, existingPrompts, nameSuffix = '', preserveIdIfFree = false) {
    const cloned = JSON.parse(JSON.stringify(prompt));
    const origId = getPromptId(prompt);
    const newId = genUniquePromptId(existingPrompts, preserveIdIfFree ? origId : '');
    cloned.id = newId;
    if ('identifier' in cloned) cloned.identifier = newId;
    if ('marker' in cloned) delete cloned.marker;
    if (nameSuffix) {
      const baseName = cloned.name || '';
      cloned.name = baseName ? `${baseName}${nameSuffix}` : `未命名条目${nameSuffix}`;
    }
    return cloned;
  }

  // ===== 相对顺序锚点插入算法（找楼上邻居 → 找楼下邻居 → 末尾兜底） =====
  function findMatchingIndexInList(list, refPrompt) {
    const rId = getPromptId(refPrompt);
    const rName = (refPrompt?.name || '').trim();
    if (rId) {
      const byId = list.findIndex((x) => getPromptId(x) === rId);
      if (byId >= 0) return byId;
    }
    if (rName) {
      const byName = list.findIndex((x) => (x.name || '').trim() === rName);
      if (byName >= 0) return byName;
    }
    return -1;
  }

  function insertPromptByRelativeOrder(targetList, refList, entryToInsert, preserveIdIfFree = true, targetGroupIds = null) {
    const copy = Array.isArray(targetList) ? targetList.map((x) => JSON.parse(JSON.stringify(x))) : [];
    const srcId = getPromptId(entryToInsert);

    // 保护系统与占位条目：目标中已存在时绝不重复插入
    if (isProtectedPrompt(entryToInsert)) {
      const existsIdx = copy.findIndex((x) => getPromptId(x) === srcId);
      if (existsIdx >= 0) {
        return { list: copy, placed: 'skipped_protected', index: existsIdx, insertedId: '' };
      }
    }

    const cloned = isProtectedPrompt(entryToInsert)
      ? JSON.parse(JSON.stringify(entryToInsert))
      : clonePromptForTarget(entryToInsert, copy, '', preserveIdIfFree);
    const insertedId = getPromptId(cloned);

    // 若指定了目标柏宝箱分组且该分组里已有条目，优先放到该分组内部末尾（同时保持视觉顺序）
    if (targetGroupIds && targetGroupIds.size > 0) {
      let lastInGrpIdx = -1;
      for (let i = 0; i < copy.length; i++) {
        if (targetGroupIds.has(getPromptId(copy[i]))) lastInGrpIdx = i;
      }
      if (lastInGrpIdx >= 0) {
        copy.splice(lastInGrpIdx + 1, 0, cloned);
        return { list: copy, placed: 'in_group', index: lastInGrpIdx + 1, insertedId };
      }
    }

    const refIdx = Array.isArray(refList) ? refList.findIndex((x) => getPromptId(x) === srcId) : -1;
    if (refIdx >= 0) {
      // 1. 优先找楼上最近邻居
      for (let i = refIdx - 1; i >= 0; i--) {
        const anchorIdx = findMatchingIndexInList(copy, refList[i]);
        if (anchorIdx >= 0) {
          copy.splice(anchorIdx + 1, 0, cloned);
          return { list: copy, placed: 'after_prev', anchorName: refList[i].name || getPromptId(refList[i]), index: anchorIdx + 1, insertedId };
        }
      }
      // 2. 楼上找不到，再找楼下最近邻居
      for (let i = refIdx + 1; i < refList.length; i++) {
        const anchorIdx = findMatchingIndexInList(copy, refList[i]);
        if (anchorIdx >= 0) {
          copy.splice(anchorIdx, 0, cloned);
          return { list: copy, placed: 'before_next', anchorName: refList[i].name || getPromptId(refList[i]), index: anchorIdx, insertedId };
        }
      }
    }

    // 3. 兜底放末尾
    copy.push(cloned);
    return { list: copy, placed: 'end', index: copy.length - 1, insertedId };
  }

  function getRoleBadgeInfo(p) {
    if (isPlaceholderPrompt(p)) return { icon: '📌', label: '占位', cls: 'nnpr-badge-purple' };
    if (isSystemPrompt(p)) return { icon: '🛡️', label: '系统', cls: 'nnpr-badge-blue' };
    const role = getPromptRole(p);
    if (role === 'user') return { icon: '👤', label: 'User', cls: 'nnpr-badge-green' };
    if (role === 'assistant') return { icon: '🤖', label: 'AI', cls: 'nnpr-badge-purple' };
    return { icon: '⚙️', label: 'Sys', cls: 'nnpr-badge-blue' };
  }

  function getPosBadgeText(p) {
    const pos = getPromptPositionInfo(p);
    if (pos.type === 'in_chat') return `@D${pos.depth}·#${pos.order}`;
    return '相对';
  }

  function uid() {
    return 'sp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function injectStyles() {
    const old = DOC.getElementById(STYLE_ID);
    if (old) old.remove();

    const style = DOC.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      #${ROOT_ID} {
        --nn-bg: linear-gradient(145deg, rgba(38, 46, 64, 0.44), rgba(20, 24, 36, 0.34));
        --nn-surface: rgba(255, 255, 255, 0.09);
        --nn-surface-hover: rgba(255, 255, 255, 0.16);
        --nn-border: rgba(255, 255, 255, 0.22);
        --nn-text: #f3f1eb;
        --nn-text-muted: rgba(235, 232, 224, 0.72);
        --nn-accent: #a6c4f0;
        --nn-accent-soft: rgba(166, 196, 240, 0.22);
        --nn-accent-text: #10141c;
        --nn-green: #88d1a0;
        --nn-green-soft: rgba(136, 209, 160, 0.22);
        --nn-red: #f09595;
        --nn-red-soft: rgba(240, 149, 149, 0.22);
        --nn-blur: blur(20px) saturate(165%);
        --nn-shadow: 0 22px 54px rgba(0, 0, 0, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.30), inset 0 -1px 0 rgba(255, 255, 255, 0.10);
        --nn-input-bg: rgba(14, 18, 28, 0.34);
        font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif;
        color: var(--nn-text);
        font-size: 13px;
        line-height: 1.5;
        box-sizing: border-box;
      }
      #${ROOT_ID} * { box-sizing: border-box; }

      #${ROOT_ID}[data-theme="dark"] {
        --nn-bg: #1c1d21;
        --nn-surface: #25272d;
        --nn-surface-hover: #2e3139;
        --nn-border: #343741;
        --nn-text: #dcd9d0;
        --nn-text-muted: #8f8d86;
        --nn-accent: #8ca3c7;
        --nn-accent-soft: rgba(140, 163, 199, 0.16);
        --nn-accent-text: #15171b;
        --nn-blur: none;
        --nn-input-bg: #17181c;
      }

      #${ROOT_ID}[data-theme="light"] {
        --nn-bg: #f6f3ec;
        --nn-surface: #ede8dd;
        --nn-surface-hover: #e4ded0;
        --nn-border: #d8d0c0;
        --nn-text: #2e2b26;
        --nn-text-muted: #6e695f;
        --nn-accent: #526c8f;
        --nn-accent-soft: rgba(82, 108, 143, 0.14);
        --nn-accent-text: #ffffff;
        --nn-green: #3f7a53;
        --nn-green-soft: rgba(63, 122, 83, 0.14);
        --nn-red: #b55454;
        --nn-red-soft: rgba(181, 84, 84, 0.13);
        --nn-blur: none;
        --nn-input-bg: #faf8f3;
      }

      .nnpr-backdrop {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        width: 100vw !important;
        height: var(--tt-base-viewport-height, 100dvh) !important;
        max-height: 100vh !important;
        z-index: 99991 !important;
        background: rgba(0, 0, 0, 0.22);
        display: flex !important;
        align-items: flex-start !important;
        justify-content: center !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch;
        box-sizing: border-box !important;
        padding: max(16px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) 12px max(16px, var(--tt-inset-bottom, env(safe-area-inset-bottom, 0px))) !important;
      }
      .nnpr-modal {
        position: relative;
        width: min(740px, 100%);
        height: min(86dvh, 750px);
        max-height: calc(100% - 24px) !important;
        margin: auto 0 !important;
        flex-shrink: 0 !important;
        border: 1px solid var(--nn-border);
        border-radius: 16px;
        box-shadow: var(--nn-shadow);
        display: flex !important;
        flex-direction: column !important;
        overflow: hidden !important;
        background: transparent;
        transition: width 0.18s ease, height 0.18s ease;
      }
      .nnpr-modal.expanded {
        width: 96vw;
        height: 94dvh;
        max-height: 94dvh;
      }
      /* 补齐线团/八股二级居中弹窗样式（确保高于主遮罩 99991） */
      #${ROOT_ID} {
        --nn-bg-soft: var(--nn-surface, rgba(255, 255, 255, 0.06));
        --nn-card: var(--nn-surface, rgba(255, 255, 255, 0.06));
      }
      #${ROOT_ID}[data-theme="light"] {
        --nn-bg-soft: rgba(0, 0, 0, 0.04);
        --nn-card: rgba(255, 255, 255, 0.85);
      }
      .nnpr-submodal-mask {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        width: 100vw !important;
        height: var(--tt-base-viewport-height, 100dvh) !important;
        max-height: 100vh !important;
        z-index: 99995;
        background: rgba(8, 12, 22, 0.56);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        display: flex !important;
        align-items: flex-start !important;
        justify-content: center !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch;
        box-sizing: border-box !important;
        padding: max(16px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) 12px max(16px, var(--tt-inset-bottom, env(safe-area-inset-bottom, 0px))) !important;
      }
      .nnpr-submodal {
        width: min(560px, 100%);
        max-height: calc(100% - 16px);
        margin: auto 0 !important;
        flex-shrink: 0 !important;
        display: flex;
        flex-direction: column;
        border-radius: 16px;
        border: 1px solid var(--nn-border);
        background: var(--nn-submodal-bg, var(--nn-bg, #1e2130));
        backdrop-filter: var(--nn-submodal-blur, var(--nn-blur));
        -webkit-backdrop-filter: var(--nn-submodal-blur, var(--nn-blur));
        box-shadow: var(--nn-shadow);
        color: var(--nn-text);
        overflow: hidden;
      }
      #${ROOT_ID}[data-theme="glass-ice"] .nnpr-submodal {
        background: linear-gradient(145deg, rgba(226, 242, 255, 0.90), rgba(202, 228, 252, 0.86));
        backdrop-filter: blur(30px) saturate(190%);
        -webkit-backdrop-filter: blur(30px) saturate(190%);
      }
      #${ROOT_ID}[data-theme="glass-ios26"] .nnpr-submodal {
        background: linear-gradient(150deg, rgba(250, 252, 255, 0.92), rgba(236, 243, 252, 0.86));
        backdrop-filter: blur(32px) saturate(200%);
        -webkit-backdrop-filter: blur(32px) saturate(200%);
        border-radius: 22px;
      }
      .nnpr-submodal-hd {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 8px;
        padding: 12px 14px 10px;
        border-bottom: 1px solid var(--nn-border);
        flex-shrink: 0;
      }
      .nnpr-submodal-bd {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        padding: 12px 14px;
      }
      .nnpr-submodal-ft {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 8px;
        padding: 10px 14px;
        border-top: 1px solid var(--nn-border);
        flex-shrink: 0;
      }
      /* 🛸 宁宁全家桶快捷跳转浮层 */
      .nnpr-suite-pop {
        position: absolute;
        top: 48px;
        right: 12px;
        z-index: 30;
        min-width: 176px;
        padding: 6px;
        border-radius: 13px;
        border: 1px solid var(--nn-border);
        background: var(--nn-submodal-bg, var(--nn-bg));
        backdrop-filter: var(--nn-submodal-blur, var(--nn-blur));
        -webkit-backdrop-filter: var(--nn-submodal-blur, var(--nn-blur));
        box-shadow: var(--nn-shadow);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .nnpr-suite-pop button {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        width: 100%;
        padding: 8px 10px;
        border-radius: 9px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--nn-text);
        font-size: 12.5px;
        cursor: pointer;
        text-align: left;
      }
      .nnpr-suite-pop button:active,
      .nnpr-suite-pop button:hover {
        background: var(--nn-bg-soft);
        border-color: var(--nn-border);
      }
      /* 🧶 线团手机端清爽单栏聊天样式 */
      .nnpr-ai-modebar {
        display: flex;
        gap: 6px;
        margin-bottom: 8px;
      }
      .nnpr-ai-modebar .nnpr-pill {
        flex: 1;
        text-align: center;
        justify-content: center;
        padding: 7px 10px;
        font-weight: 600;
      }
      .nnpr-xt-wrap {
        display: flex;
        flex-direction: column;
        height: calc(100% - 44px);
        min-height: 430px;
        gap: 6px;
      }
      .nnpr-native-select-hidden {
        display: none !important;
      }
      .nnpr-select-proxy {
        display: inline-flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        text-align: left;
        min-height: 34px;
        cursor: pointer;
        box-sizing: border-box;
      }
      .nnpr-select-proxy-label {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .nnpr-xt-topbar {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 6px;
        border-radius: 11px;
        background: var(--nn-bg-soft);
        border: 1px solid var(--nn-border);
        flex-shrink: 0;
      }
      .nnpr-xt-tok {
        font-size: 11px;
        font-weight: 600;
        white-space: nowrap;
        padding: 0 3px;
      }
      .nnpr-xt-attachbar {
        display: flex;
        align-items: center;
        gap: 6px;
        overflow-x: auto;
        white-space: nowrap;
        scrollbar-width: none;
        flex-shrink: 0;
        padding-bottom: 1px;
      }
      .nnpr-xt-attachbar::-webkit-scrollbar,
      .nnpr-xt-quickbar::-webkit-scrollbar {
        display: none;
      }
      .nnpr-xt-messages {
        flex: 1;
        min-height: 220px;
        max-height: 54dvh;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 8px 4px;
      }
      .nnpr-xt-empty {
        margin: auto;
        text-align: center;
        max-width: 300px;
        padding: 18px 12px;
      }
      .nnpr-xt-row {
        display: flex;
        width: 100%;
      }
      .nnpr-xt-row.is-user {
        justify-content: flex-end;
      }
      .nnpr-xt-row.is-ai {
        justify-content: flex-start;
      }
      .nnpr-xt-bubble {
        max-width: 92%;
        padding: 9px 11px;
        border-radius: 14px;
        border: 1px solid var(--nn-border);
        background: var(--nn-bg-soft);
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 12.8px;
        line-height: 1.55;
        word-break: break-word;
      }
      .nnpr-xt-bubble.is-user {
        background: rgba(124, 156, 255, 0.16);
        border-color: rgba(124, 156, 255, 0.38);
        border-bottom-right-radius: 4px;
      }
      .nnpr-xt-bubble.is-ai {
        border-bottom-left-radius: 4px;
      }
      .nnpr-xt-bubble.is-pinned {
        border-color: var(--nn-accent);
      }
      .nnpr-xt-meta {
        font-size: 11px;
        color: var(--nn-text-muted);
      }
      .nnpr-xt-prose {
        white-space: pre-wrap;
      }
      .nnpr-xt-patch {
        border: 1px solid var(--nn-border);
        border-radius: 10px;
        background: var(--nn-surface, rgba(0, 0, 0, 0.12));
        overflow: hidden;
      }
      .nnpr-xt-patch summary {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        padding: 7px 9px;
        cursor: pointer;
        list-style: none;
        font-size: 12px;
        font-weight: 600;
      }
      .nnpr-xt-patch summary::-webkit-details-marker {
        display: none;
      }
      .nnpr-xt-patch-title {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .nnpr-xt-patch-body {
        border-top: 1px solid var(--nn-border);
        padding: 8px 9px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .nnpr-xt-patch-body pre {
        margin: 0;
        white-space: pre-wrap;
        word-break: break-word;
        font-family: inherit;
        font-size: 12px;
        line-height: 1.5;
        max-height: 220px;
        overflow-y: auto;
      }
      .nnpr-xt-patch-actions {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        justify-content: flex-end;
      }
      .nnpr-xt-actions {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        padding-top: 2px;
        border-top: 1px dashed var(--nn-border);
      }
      .nnpr-xt-actions button {
        background: none;
        border: none;
        color: var(--nn-text-muted);
        font-size: 11px;
        padding: 2px 0;
        cursor: pointer;
      }
      .nnpr-xt-quickbar {
        display: flex;
        gap: 6px;
        overflow-x: auto;
        white-space: nowrap;
        scrollbar-width: none;
        flex-shrink: 0;
        padding: 2px 0;
      }
      .nnpr-xt-quickbar .nnpr-pill {
        font-size: 11.5px;
        padding: 4px 9px;
        flex-shrink: 0;
      }
      .nnpr-xt-composer {
        display: flex;
        gap: 6px;
        align-items: flex-end;
        flex-shrink: 0;
      }
      .nnpr-xt-input {
        flex: 1;
        min-height: 76px !important;
        max-height: 190px;
        line-height: 1.55 !important;
        font-size: 13.5px !important;
        padding: 9px 11px !important;
        resize: none;
        overflow-y: auto;
      }
      .nnpr-xt-send {
        height: 36px;
        padding: 0 12px !important;
        flex-shrink: 0;
      }
      .nnpr-modal::before {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 0;
        background: var(--nn-bg);
        backdrop-filter: var(--nn-blur);
        -webkit-backdrop-filter: var(--nn-blur);
        pointer-events: none;
      }
      #nnpr-tabs-wrap, .nnpr-body {
        position: relative;
        z-index: 1;
      }

      .nnpr-header {
        position: relative;
        z-index: 20;
        display: flex !important;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 12px 14px;
        border-bottom: 1px solid var(--nn-border);
        flex: 0 0 auto !important;
      }
      .nnpr-header-left {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        flex: 1;
      }
      .nnpr-title {
        font-size: 15px;
        font-weight: 600;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .nnpr-ver {
        font-size: 11px;
        color: var(--nn-text-muted);
        font-weight: 400;
      }
      .nnpr-header-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-shrink: 0;
      }

      .nnpr-body {
        display: block !important;
        flex: 1 1 0% !important;
        min-height: 0 !important;
        height: 0 !important;
        overflow-y: scroll !important;
        overflow-x: hidden !important;
        -webkit-overflow-scrolling: touch !important;
        overscroll-behavior: contain !important;
        touch-action: pan-y !important;
        padding: 12px 14px calc(32px + env(safe-area-inset-bottom, 0px)) !important;
      }
      .nnpr-body > * { margin-bottom: 10px !important; }
      .nnpr-body > *:last-child { margin-bottom: 0 !important; }

      .nnpr-tabs {
        display: flex !important;
        gap: 6px;
        padding: 8px 14px;
        border-bottom: 1px solid var(--nn-border);
        flex: 0 0 auto !important;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
      }
      .nnpr-tab {
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--nn-text-muted);
        font-size: 12.5px;
        cursor: pointer;
        white-space: nowrap;
      }
      .nnpr-tab.active {
        background: var(--nn-accent-soft);
        color: var(--nn-accent);
        font-weight: 600;
      }

      .nnpr-btn {
        appearance: none;
        border: 1px solid var(--nn-border);
        background: var(--nn-surface);
        color: var(--nn-text);
        border-radius: 8px;
        padding: 6px 10px;
        font-size: 12px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        user-select: none;
        white-space: nowrap;
      }
      .nnpr-btn:disabled { opacity: 0.35; cursor: not-allowed; }
      .nnpr-btn-primary {
        background: var(--nn-accent);
        color: var(--nn-accent-text);
        border-color: transparent;
        font-weight: 600;
      }
      .nnpr-btn-danger {
        color: var(--nn-red);
        border-color: var(--nn-red-soft);
        background: var(--nn-red-soft);
      }
      .nnpr-btn-icon { padding: 4px 7px; min-width: 26px; }
      .nnpr-btn-sm { padding: 4px 8px; font-size: 11.5px; border-radius: 6px; }

      .nnpr-input, .nnpr-select, .nnpr-textarea {
        width: 100%;
        background: var(--nn-input-bg);
        color: var(--nn-text);
        border: 1px solid var(--nn-border);
        border-radius: 8px;
        padding: 8px 10px;
        font-size: 13px;
        outline: none;
        font-family: inherit;
      }
      .nnpr-input:focus, .nnpr-select:focus, .nnpr-textarea:focus {
        border-color: var(--nn-accent);
      }
      .nnpr-textarea {
        min-height: 210px;
        resize: vertical;
        line-height: 1.6;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "PingFang SC", monospace;
      }
      #nnpr-single-textarea {
        min-height: 46dvh;
        max-height: 62dvh;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        overscroll-behavior: contain;
        font-size: 14px;
        line-height: 1.65;
      }
      #nnpr-single-textarea.is-focus {
        min-height: 68dvh;
        max-height: 76dvh;
      }
      .nnpr-snippet-strip {
        display: flex;
        gap: 5px;
        overflow-x: auto;
        padding: 4px 0 2px;
        -webkit-overflow-scrolling: touch;
        align-items: center;
      }
      .nnpr-snippet-pill {
        flex-shrink: 0;
        padding: 3px 8px;
        border-radius: 999px;
        border: 1px solid var(--nn-border);
        background: var(--nn-bg-soft);
        color: var(--nn-text);
        font-size: 11.5px;
        cursor: pointer;
        white-space: nowrap;
      }

      .nnpr-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .nnpr-pill {
        padding: 5px 11px;
        border-radius: 999px;
        border: 1px solid var(--nn-border);
        background: var(--nn-surface);
        color: var(--nn-text-muted);
        font-size: 12px;
        cursor: pointer;
      }
      .nnpr-pill.active {
        background: var(--nn-accent-soft);
        color: var(--nn-accent);
        border-color: var(--nn-accent);
        font-weight: 600;
      }

      .nnpr-section {
        display: block;
        border: 1px solid var(--nn-border);
        border-radius: 12px;
        background: var(--nn-surface);
        overflow: hidden;
      }
      .nnpr-section-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 12px;
        cursor: pointer;
        font-weight: 600;
        font-size: 13px;
        user-select: none;
        gap: 8px;
      }
      .nnpr-section-list {
        display: block;
        border-top: 1px solid var(--nn-border);
      }
      .nnpr-row-wrap {
        display: block;
        border-bottom: 1px solid var(--nn-border);
      }
      .nnpr-row-wrap:last-child { border-bottom: none; }
      .nnpr-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 12px;
      }
      .nnpr-row-main {
        display: flex;
        align-items: center;
        gap: 7px;
        min-width: 0;
        flex: 1;
      }
      .nnpr-item-name {
        font-weight: 500;
        cursor: pointer;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .nnpr-mask-blur {
        display: inline-block;
        filter: blur(5px);
        -webkit-filter: blur(5px);
        user-select: none;
        -webkit-user-select: none;
        transition: filter 0.15s ease;
      }
      .nnpr-eye-btn {
        border: none;
        background: transparent;
        color: var(--nn-text-muted);
        cursor: pointer;
        padding: 2px 4px;
        font-size: 13px;
        line-height: 1;
        border-radius: 6px;
        flex-shrink: 0;
        opacity: 0.78;
      }
      .nnpr-eye-btn:hover { opacity: 1; background: var(--nn-surface-hover); }
      .nnpr-row-actions {
        display: flex;
        align-items: center;
        gap: 4px;
        flex-wrap: wrap;
        flex-shrink: 0;
      }

      .nnpr-inline-drawer, .nnpr-entry-settings {
        padding: 10px 12px 12px;
        background: var(--nn-input-bg);
        border-top: 1px dashed var(--nn-border);
      }
      .nnpr-entry-settings > * { margin-bottom: 8px; }
      .nnpr-entry-settings > *:last-child { margin-bottom: 0; }
      .nnpr-settings-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
      }
      .nnpr-settings-grid .nnpr-select,
      .nnpr-settings-grid .nnpr-input {
        width: auto;
        padding: 5px 8px;
        font-size: 12px;
      }
      .nnpr-rec-item {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        cursor: pointer;
        font-size: 12px;
      }

      .nnpr-copy-targets {
        max-height: 170px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        border: 1px solid var(--nn-border);
        border-radius: 8px;
        background: var(--nn-surface);
      }
      .nnpr-copy-target-item {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 7px 10px;
        border-bottom: 1px solid var(--nn-border);
        cursor: pointer;
        font-size: 12.5px;
      }
      .nnpr-copy-target-item:last-child { border-bottom: none; }
      .nnpr-copy-target-item.selected {
        background: var(--nn-accent-soft);
        color: var(--nn-accent);
        font-weight: 600;
      }

      .nnpr-badge {
        font-size: 11px;
        padding: 2px 6px;
        border-radius: 6px;
        background: var(--nn-accent-soft);
        color: var(--nn-accent);
        white-space: nowrap;
        flex-shrink: 0;
        max-width: 170px;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .nnpr-badge-clickable { cursor: pointer; }
      .nnpr-badge-blue { background: rgba(110, 155, 220, 0.22); color: #8ab4f8; }
      .nnpr-badge-green { background: var(--nn-green-soft); color: var(--nn-green); }
      .nnpr-badge-purple { background: rgba(175, 140, 220, 0.22); color: #c4a7e7; }
      .nnpr-badge-red { background: var(--nn-red-soft); color: var(--nn-red); }
      .nnpr-badge-muted { background: rgba(128, 128, 128, 0.16); color: var(--nn-text-muted); }

      .nnpr-folder-head {
        display: flex;
        flex-direction: column;
        gap: 7px;
        padding: 10px 12px;
      }
      .nnpr-folder-top {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .nnpr-folder-title {
        font-weight: 600;
        font-size: 13.5px;
        cursor: pointer;
        flex: 1;
        min-width: 0;
        word-break: break-word;
        line-height: 1.4;
      }
      .nnpr-folder-bottom {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        padding-left: 42px;
      }
      .nnpr-folder-meta {
        display: flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }

      .nnpr-switch {
        position: relative;
        width: 34px;
        height: 19px;
        border-radius: 999px;
        background: rgba(128, 128, 128, 0.34);
        border: 1px solid var(--nn-border);
        cursor: pointer;
        flex-shrink: 0;
      }
      .nnpr-switch::after {
        content: "";
        position: absolute;
        top: 2px;
        left: 2px;
        width: 13px;
        height: 13px;
        border-radius: 50%;
        background: #fff;
        transition: transform 0.15s;
      }
      .nnpr-switch.on {
        background: var(--nn-green);
        border-color: transparent;
      }
      .nnpr-switch.on::after {
        transform: translateX(15px);
      }

      .nnpr-tri-group {
        display: inline-flex;
        border: 1px solid var(--nn-border);
        border-radius: 7px;
        overflow: hidden;
      }
      .nnpr-tri-btn {
        border: none;
        background: transparent;
        color: var(--nn-text-muted);
        padding: 4px 9px;
        font-size: 11.5px;
        cursor: pointer;
      }
      .nnpr-tri-btn.active-on { background: var(--nn-green-soft); color: var(--nn-green); font-weight: 600; }
      .nnpr-tri-btn.active-off { background: var(--nn-red-soft); color: var(--nn-red); font-weight: 600; }
      .nnpr-tri-btn.active-keep { background: var(--nn-accent-soft); color: var(--nn-accent); font-weight: 600; }

      .nnpr-charbar {
        display: flex;
        flex-wrap: nowrap;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        gap: 6px;
        padding: 8px;
        background: var(--nn-input-bg);
        border: 1px solid var(--nn-border);
        border-radius: 10px;
      }
      .nnpr-charbar::-webkit-scrollbar { display: none; }
      .nnpr-char-btn {
        flex-shrink: 0;
        border: 1px solid var(--nn-border);
        background: var(--nn-surface);
        color: var(--nn-text);
        border-radius: 6px;
        padding: 5px 10px;
        font-size: 12px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        cursor: pointer;
      }

      .nnpr-card {
        display: block;
        background: var(--nn-surface);
        border: 1px solid var(--nn-border);
        border-radius: 12px;
        padding: 12px;
      }
      .nnpr-card > * { margin-bottom: 10px; }
      .nnpr-card > *:last-child { margin-bottom: 0; }
      .nnpr-batch-sticky {
        position: sticky;
        top: 0;
        z-index: 6;
        background: var(--nn-surface);
        box-shadow: 0 8px 22px rgba(0, 0, 0, 0.32);
      }
      #${ROOT_ID}[data-theme="glass-dark"] .nnpr-batch-sticky {
        background: rgba(22, 27, 40, 0.92);
        backdrop-filter: blur(18px) saturate(160%);
        -webkit-backdrop-filter: blur(18px) saturate(160%);
        border-color: rgba(255, 255, 255, 0.26);
      }
      .nnpr-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .nnpr-muted { color: var(--nn-text-muted); font-size: 12px; }
      .nnpr-empty { text-align: center; padding: 20px 12px; color: var(--nn-text-muted); font-size: 12.5px; }

      #${ROOT_ID}[data-theme="glass-dark"] .nnpr-title,
      #${ROOT_ID}[data-theme="glass-dark"] .nnpr-section-head,
      #${ROOT_ID}[data-theme="glass-dark"] .nnpr-item-name {
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
      }

      .nnpr-diff-pane {
        background: var(--nn-input-bg);
        border: 1px solid var(--nn-border);
        border-radius: 8px;
        padding: 8px;
        font-size: 12px;
        white-space: pre-wrap;
        word-break: break-word;
        max-height: 200px;
        overflow-y: auto;
        line-height: 1.55;
      }
      .nnpr-diff-line {
        display: block;
        padding: 1px 6px;
        border-radius: 4px;
        margin-bottom: 2px;
      }
      .nnpr-diff-add { background: rgba(120, 210, 150, 0.22); color: #b7f5ca; }
      .nnpr-diff-del { background: rgba(240, 120, 120, 0.24); color: #ffc2c2; }
      #${ROOT_ID}[data-theme="light"] .nnpr-diff-add { background: rgba(56, 148, 86, 0.16); color: #1f5c34; }
      #${ROOT_ID}[data-theme="light"] .nnpr-diff-del { background: rgba(196, 68, 68, 0.15); color: #8a2424; }
      #${ROOT_ID}[data-theme="glass-ice"] {
        --nn-bg: linear-gradient(145deg, rgba(214, 236, 255, 0.64), rgba(186, 220, 252, 0.54));
        --nn-surface: rgba(255, 255, 255, 0.44);
        --nn-surface-hover: rgba(255, 255, 255, 0.62);
        --nn-bg-soft: rgba(255, 255, 255, 0.36);
        --nn-card: rgba(255, 255, 255, 0.48);
        --nn-border: rgba(255, 255, 255, 0.68);
        --nn-text: #162a42;
        --nn-text-muted: #476584;
        --nn-accent: #2e77c9;
        --nn-accent-soft: rgba(46, 119, 201, 0.16);
        --nn-accent-text: #ffffff;
        --nn-green: #267c56;
        --nn-green-soft: rgba(38, 124, 86, 0.16);
        --nn-red: #c44a5c;
        --nn-red-soft: rgba(196, 74, 92, 0.16);
        --nn-input-bg: rgba(255, 255, 255, 0.56);
        --nn-blur: blur(24px) saturate(185%);
        --nn-shadow: 0 20px 54px rgba(32, 84, 148, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.72);
      }
      #${ROOT_ID}[data-theme="glass-ios26"] {
        --nn-bg: linear-gradient(150deg, rgba(248, 251, 255, 0.66), rgba(232, 240, 250, 0.54));
        --nn-surface: rgba(255, 255, 255, 0.50);
        --nn-surface-hover: rgba(255, 255, 255, 0.70);
        --nn-bg-soft: rgba(255, 255, 255, 0.40);
        --nn-card: rgba(255, 255, 255, 0.54);
        --nn-border: rgba(255, 255, 255, 0.78);
        --nn-text: #191f2a;
        --nn-text-muted: #526074;
        --nn-accent: #007aff;
        --nn-accent-soft: rgba(0, 122, 255, 0.14);
        --nn-accent-text: #ffffff;
        --nn-green: #1f8a4c;
        --nn-green-soft: rgba(31, 138, 76, 0.15);
        --nn-red: #d9384a;
        --nn-red-soft: rgba(217, 56, 74, 0.15);
        --nn-input-bg: rgba(255, 255, 255, 0.62);
        --nn-blur: blur(28px) saturate(195%);
        --nn-shadow: 0 24px 60px rgba(15, 26, 46, 0.18), inset 0 1.5px 0 rgba(255, 255, 255, 0.85);
      }
      #${ROOT_ID}[data-theme="glass-ios26"] .nnpr-modal { border-radius: 24px; }
      #${ROOT_ID}[data-theme="glass-ios26"] .nnpr-btn,
      #${ROOT_ID}[data-theme="glass-ios26"] .nnpr-pill { border-radius: 999px; }
      #${ROOT_ID}[data-theme="glass-ios26"] .nnpr-card {
        border-radius: 18px;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65);
      }
      #${ROOT_ID}[data-theme="glass-ice"] .nnpr-batch-sticky,
      #${ROOT_ID}[data-theme="glass-ios26"] .nnpr-batch-sticky {
        background: rgba(242, 248, 255, 0.88);
        backdrop-filter: blur(18px) saturate(175%);
        -webkit-backdrop-filter: blur(18px) saturate(175%);
        border-color: rgba(255, 255, 255, 0.8);
      }
      #${ROOT_ID}[data-theme="glass-ice"] .nnpr-diff-add,
      #${ROOT_ID}[data-theme="glass-ios26"] .nnpr-diff-add { background: rgba(40, 160, 86, 0.16); color: #196b38; }
      #${ROOT_ID}[data-theme="glass-ice"] .nnpr-diff-del,
      #${ROOT_ID}[data-theme="glass-ios26"] .nnpr-diff-del { background: rgba(214, 64, 80, 0.15); color: #9c2434; }

      .nnpr-ver {
        cursor: pointer;
        border-bottom: 1px dashed var(--nn-border);
        padding: 0 3px;
        border-radius: 4px;
        transition: background 0.15s;
      }
      .nnpr-ver:hover { background: var(--nn-accent-soft); }

      @keyframes nnprPopIn {
        from { opacity: 0; transform: scale(0.95) translateY(6px); }
        to { opacity: 1; transform: scale(1) translateY(0); }
      }
      .nnpr-subdialog-mask {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        width: 100vw !important;
        height: var(--tt-base-viewport-height, 100dvh) !important;
        max-height: 100vh !important;
        z-index: 99999;
        background: rgba(10, 14, 24, 0.42);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        display: flex !important;
        align-items: flex-start !important;
        justify-content: center !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch;
        box-sizing: border-box !important;
        padding: max(16px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) 12px max(16px, var(--tt-inset-bottom, env(safe-area-inset-bottom, 0px))) !important;
      }
      #${ROOT_ID}[data-theme="glass-ice"] .nnpr-subdialog-mask,
      #${ROOT_ID}[data-theme="glass-ios26"] .nnpr-subdialog-mask {
        background: rgba(18, 36, 62, 0.24);
      }
      .nnpr-subdialog {
        width: min(820px, 95vw);
        max-height: calc(100% - 16px);
        margin: auto 0 !important;
        flex-shrink: 0 !important;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 16px;
        border-radius: 18px;
        border: 1px solid var(--nn-border);
        background: var(--nn-submodal-bg, var(--nn-bg));
        backdrop-filter: var(--nn-submodal-blur, var(--nn-blur));
        -webkit-backdrop-filter: var(--nn-submodal-blur, var(--nn-blur));
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.34);
        color: var(--nn-text);
        animation: nnprPopIn 0.18s ease-out;
        overflow: hidden;
      }
      #${ROOT_ID}[data-theme="glass-ice"] .nnpr-subdialog {
        background: linear-gradient(145deg, rgba(226, 242, 255, 0.88), rgba(202, 228, 252, 0.84));
        backdrop-filter: blur(30px) saturate(190%);
        -webkit-backdrop-filter: blur(30px) saturate(190%);
      }
      #${ROOT_ID}[data-theme="glass-ios26"] .nnpr-subdialog {
        background: linear-gradient(150deg, rgba(250, 252, 255, 0.90), rgba(236, 243, 252, 0.84));
        backdrop-filter: blur(32px) saturate(200%);
        -webkit-backdrop-filter: blur(32px) saturate(200%);
        border-radius: 22px;
      }
      .nnpr-subdialog-body {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .nnpr-font-shelf {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 6px;
      }
      .nnpr-font-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 9px;
        border-radius: 999px;
        border: 1px solid var(--nn-border);
        background: var(--nn-surface);
        color: var(--nn-text);
        font-size: 12px;
        cursor: pointer;
        max-width: 100%;
      }
      .nnpr-font-chip.active {
        background: var(--nn-accent-soft);
        border-color: var(--nn-accent);
        color: var(--nn-accent);
        font-weight: 600;
      }
      .nnpr-font-chip-del {
        border: none;
        background: transparent;
        color: var(--nn-text-muted);
        cursor: pointer;
        padding: 0 2px;
        font-size: 12px;
        line-height: 1;
      }
      .nnpr-font-chip-del:hover { color: var(--nn-red); }
      .nnpr-tok-meter {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 6px;
        padding: 6px 10px;
        border-radius: 9px;
        font-size: 12px;
        background: var(--nn-surface);
        border: 1px solid var(--nn-border);
      }
      .nnpr-tok-meter.warn {
        background: rgba(245, 166, 35, 0.15);
        border-color: rgba(245, 166, 35, 0.55);
      }
      .nnpr-tok-meter.danger {
        background: rgba(240, 100, 110, 0.16);
        border-color: rgba(240, 100, 110, 0.6);
      }
      .nnpr-diff-eq { color: var(--nn-text-muted); }
      .nnpr-range { width: 100%; accent-color: var(--nn-accent); }

      #${FLOAT_BTN_ID} {
        position: fixed !important;
        z-index: 99981 !important;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.28);
        background: rgba(34, 42, 60, 0.56);
        backdrop-filter: blur(12px) saturate(150%);
        -webkit-backdrop-filter: blur(12px) saturate(150%);
        color: #f3f1eb;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.32);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: grab;
        font-size: 18px;
        user-select: none;
        touch-action: none !important;
        opacity: 1;
        transition: opacity 0.3s ease, transform 0.28s ease;
      }
      #${FLOAT_BTN_ID}.nnpr-float-snap {
        transition: left 0.22s ease, right 0.22s ease, top 0.22s ease, opacity 0.3s ease, transform 0.28s ease !important;
      }
      #${FLOAT_BTN_ID}.nnpr-float-idle-left {
        opacity: var(--nn-float-idle-op, 0.30) !important;
        transform: translateX(calc(var(--nn-float-tuck-px, 24px) * -1)) !important;
      }
      #${FLOAT_BTN_ID}.nnpr-float-idle-right {
        opacity: var(--nn-float-idle-op, 0.30) !important;
        transform: translateX(var(--nn-float-tuck-px, 24px)) !important;
      }
      .nnpr-preset-preview {
        padding: 8px 12px 10px;
        background: var(--nn-input-bg);
        border-top: 1px dashed var(--nn-border);
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }

      .nnpr-row-wrap.nnpr-drop-before {
        border-top: 2.5px solid var(--nn-accent, #6e96ff) !important;
      }
      .nnpr-row-wrap.nnpr-drop-after {
        border-bottom: 2.5px solid var(--nn-accent, #6e96ff) !important;
      }
      .nnpr-row-wrap.nnpr-dragging {
        opacity: 0.45;
      }

      @media (max-width: 767px) {
        .nnpr-backdrop {
          padding: 0 !important;
          align-items: stretch !important;
          overflow: hidden !important;
        }
        .nnpr-modal {
          width: 100% !important;
          height: 100% !important;
          max-height: 100% !important;
          margin: 0 !important;
          border-radius: 0 !important;
          border: none !important;
        }
        .nnpr-header {
          padding-top: max(10px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) !important;
        }
        .nnpr-section-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 6px 0;
        }
        .nnpr-row-wrap {
          margin-bottom: 8px !important;
        }
        .nnpr-row {
          flex-wrap: wrap;
          gap: 8px;
          padding: 9px 10px;
        }
        .nnpr-row-actions {
          width: 100%;
          justify-content: flex-end;
          gap: 7px;
        }
        .nnpr-toolbar {
          gap: 7px;
        }
        .nnpr-btn,
        .nnpr-btn-sm {
          padding: 6px 9px;
        }
      }
    `;
    DOC.head.appendChild(style);
  }

  // ===== 三大入口挂载（魔法棒 + 拓展界面 + 悬浮球） =====
  function mountEntryButtons() {
    // 1. 魔法棒菜单入口
    const oldWand = DOC.getElementById(WAND_BTN_ID);
    if (oldWand) oldWand.remove();
    if (state.store.buttons.wand) {
      const menu = DOC.getElementById('extensionsMenu');
      if (menu) {
        const item = DOC.createElement('div');
        item.id = WAND_BTN_ID;
        item.className = 'list-group-item flex-container flexGap5 interactable';
        item.innerHTML = `<i class="fa-solid fa-sliders"></i><span>${APP_NAME}</span>`;
        item.addEventListener('click', () => openModal('home'));
        menu.appendChild(item);
      }
    }

    // 2. 拓展界面折叠栏入口
    const oldExt = DOC.getElementById(EXT_PANEL_ID);
    if (oldExt) oldExt.remove();
    if (state.store.buttons.extension) {
      const extContainer = DOC.getElementById('extensions_settings2') || DOC.getElementById('extensions_settings');
      if (extContainer) {
        const wrap = DOC.createElement('div');
        wrap.id = EXT_PANEL_ID;
        wrap.style.cssText = 'margin: 6px 0; border: 1px solid rgba(255,255,255,0.14); border-radius: 8px; overflow: hidden;';
        wrap.innerHTML = `
          <div id="nnpr-ext-bar" style="display:flex; align-items:center; justify-content:space-between; padding: 8px 10px; cursor:pointer; background: rgba(255,255,255,0.05);">
            <span style="font-weight:600;">🧵 ${APP_NAME} (v${VERSION})</span>
            <div style="display:flex; align-items:center; gap:6px;">
              <button type="button" class="menu_button" id="nnpr-ext-quick-open" style="width:auto; padding:3px 10px; margin:0;">打开</button>
              <span id="nnpr-ext-arrow" style="font-size:12px; opacity:0.75;">▾</span>
            </div>
          </div>
          <div id="nnpr-ext-body" style="padding: 8px 10px; display: none; border-top: 1px solid rgba(255,255,255,0.1);">
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="menu_button" id="nnpr-ext-open-btn" style="width:auto;">打开预设管理</button>
              <button type="button" class="menu_button" id="nnpr-ext-cross-btn" style="width:auto;">跨预设缝合对比</button>
              <button type="button" class="menu_button" id="nnpr-ext-setting-btn" style="width:auto;">入口与主题设置</button>
            </div>
          </div>
        `;
        const bar = wrap.querySelector('#nnpr-ext-bar');
        const body = wrap.querySelector('#nnpr-ext-body');
        const arrow = wrap.querySelector('#nnpr-ext-arrow');
        bar.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const isHidden = body.style.display === 'none';
          body.style.display = isHidden ? 'block' : 'none';
          arrow.textContent = isHidden ? '▴' : '▾';
        });
        wrap.querySelector('#nnpr-ext-quick-open').addEventListener('click', (ev) => {
          ev.stopPropagation();
          openModal('home');
        });
        wrap.querySelector('#nnpr-ext-open-btn').addEventListener('click', (ev) => {
          ev.stopPropagation();
          openModal('home');
        });
        wrap.querySelector('#nnpr-ext-cross-btn').addEventListener('click', (ev) => {
          ev.stopPropagation();
          openModal('cross');
        });
        wrap.querySelector('#nnpr-ext-setting-btn').addEventListener('click', (ev) => {
          ev.stopPropagation();
          openModal('settings');
        });
        extContainer.appendChild(wrap);
      }
    }

    // 3. 屏幕悬浮球入口
    const oldFloat = DOC.getElementById(FLOAT_BTN_ID);
    if (oldFloat) oldFloat.remove();
    const ufoCfg = getSharedUfoConfig();
    if (state.store.buttons.floating && !(ufoCfg.enabled && ufoCfg.hideSingleFabs)) {
      const btn = DOC.createElement('button');
      btn.id = FLOAT_BTN_ID;
      btn.type = 'button';
      btn.title = `点击打开${APP_NAME}（可拖动并自动贴边半隐身）`;
      btn.textContent = state.store.floatingIcon || '🧵';
      applyFloatingPosition(btn, true);
      bindFloatingDrag(btn);
      DOC.body.appendChild(btn);
    } else {
      unregisterFabSlot();
    }
  }

  let floatIdleTimer = null;

  function scheduleFloatingIdle(btn) {
    clearTimeout(floatIdleTimer);
    floatIdleTimer = setTimeout(() => {
      if (!btn || !btn.isConnected) return;
      const isLeft = state.store.floatingPos.left != null;
      btn.classList.remove('nnpr-float-idle-left', 'nnpr-float-idle-right');
      btn.classList.add(isLeft ? 'nnpr-float-idle-left' : 'nnpr-float-idle-right');
    }, 2200);
  }

  function wakeFloatingButton(btn) {
    clearTimeout(floatIdleTimer);
    if (!btn) return;
    btn.classList.remove('nnpr-float-idle-left', 'nnpr-float-idle-right');
  }

  function bindFloatingDrag(btn) {
    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;

    scheduleFloatingIdle(btn);
    btn.addEventListener('pointerenter', () => wakeFloatingButton(btn));
    btn.addEventListener('pointerleave', () => {
      if (!dragging) scheduleFloatingIdle(btn);
    });

    btn.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      wakeFloatingButton(btn);
      dragging = true;
      moved = false;
      const rect = btn.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      origLeft = rect.left;
      origTop = rect.top;
      btn.classList.remove('nnpr-float-snap');
      try {
        btn.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    });

    btn.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 6) moved = true;
      if (!moved) return;
      e.preventDefault();
      const sz = Math.max(34, Math.min(60, Number(state.store.floatingSize || 44)));
      const vw = WIN.innerWidth || DOC.documentElement.clientWidth || 360;
      const vh = WIN.innerHeight || DOC.documentElement.clientHeight || 640;
      const nextLeft = Math.max(6, Math.min(vw - sz - 6, origLeft + dx));
      const nextTop = Math.max(8, Math.min(vh - sz - 8, origTop + dy));
      btn.style.left = `${nextLeft}px`;
      btn.style.right = 'auto';
      btn.style.top = `${nextTop}px`;
      btn.style.bottom = 'auto';
    });

    const finishDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      try {
        btn.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (!moved) {
        openModal('home');
        scheduleFloatingIdle(btn);
        return;
      }
      const rect = btn.getBoundingClientRect();
      const vw = WIN.innerWidth || DOC.documentElement.clientWidth || 360;
      const vh = WIN.innerHeight || DOC.documentElement.clientHeight || 640;
      const centerX = rect.left + rect.width / 2;
      const snapLeft = centerX < vw / 2;
      const sz = Math.max(34, Math.min(60, Number(state.store.floatingSize || 44)));
      const clampedTop = Math.max(12, Math.min(vh - sz - 12, Math.round(rect.top)));

      state.store.floatingPos = {
        top: clampedTop,
        bottom: null,
        left: snapLeft ? 6 : null,
        right: snapLeft ? null : 6,
      };
      saveStore();
      btn.classList.add('nnpr-float-snap');
      applyFloatingPosition(btn);
      setTimeout(() => {
        btn.classList.remove('nnpr-float-snap');
        scheduleFloatingIdle(btn);
      }, 260);
    };

    btn.addEventListener('pointerup', finishDrag);
    btn.addEventListener('pointercancel', finishDrag);
    btn.addEventListener('touchcancel', finishDrag);
  }

  function applyFloatingPosition(btn, shouldRegister = true) {
    const pos = state.store.floatingPos;
    const sz = Math.max(34, Math.min(60, Number(state.store.floatingSize || 44)));
    const idleOp = Math.max(10, Math.min(85, Number(state.store.floatingIdleOpacity ?? 30))) / 100;
    const tuck = Math.max(0, Math.min(80, Number(state.store.floatingTuckDepth ?? 55)));
    const tuckPx = Math.round((sz * tuck) / 100);
    const vh = WIN.innerHeight || DOC.documentElement.clientHeight || 640;
    const side = pos.left != null && pos.right == null ? 'left' : 'right';
    const rawTop = pos.top != null ? pos.top : pos.bottom != null ? Math.max(12, vh - sz - pos.bottom) : 174;
    const finalTop = state.store.syncFabAutoStagger
      ? resolveStaggeredFabTop(side, rawTop, sz)
      : Math.max(8, Math.min(vh - sz - 8, rawTop));
    btn.textContent = state.store.floatingIcon || '🧵';
    btn.style.width = `${sz}px`;
    btn.style.height = `${sz}px`;
    btn.style.fontSize = `${Math.round(sz * 0.42)}px`;
    btn.style.setProperty('--nn-float-idle-op', idleOp.toFixed(2));
    btn.style.setProperty('--nn-float-tuck-px', `${tuckPx}px`);
    btn.style.top = `${finalTop}px`;
    btn.style.bottom = 'auto';
    btn.style.left = side === 'left' ? `${pos.left ?? 6}px` : 'auto';
    btn.style.right = side === 'right' ? `${pos.right ?? 6}px` : 'auto';
    if (shouldRegister && state.store.buttons?.floating) registerFabSlot(side, finalTop, sz);
  }

  function updateFloatingButton(shouldRegister = true) {
    const btn = DOC.getElementById(FLOAT_BTN_ID);
    if (btn) applyFloatingPosition(btn, shouldRegister);
  }

  function recordLastViewState() {
    const om = state.store.openDefaultMode || (state.store.rememberLastView ? 'remember' : 'home');
    if (om !== 'remember' && !state.store.rememberLastView) return;
    const next = {
      view: state.view || 'home',
      presetName: state.currentPreset || '',
      presetTab: state.presetTab || 'subpresets',
      crossTab: state.crossTab || 'compare',
    };
    const prev = state.store.lastViewState || {};
    if (
      prev.view !== next.view ||
      prev.presetName !== next.presetName ||
      prev.presetTab !== next.presetTab ||
      prev.crossTab !== next.crossTab
    ) {
      state.store.lastViewState = next;
      saveStore();
    }
  }

  function openModal(targetView = 'home', opts = {}) {
    state.isOpen = true;
    state.editingSubPreset = null;
    state.copyPanelId = null;
    state.allPresetsLimit = PAGE_SIZE;
    refreshPresetsLite();
    const rawOpenMode = state.store.openDefaultMode || (state.store.rememberLastView ? 'remember' : 'home');
    const openMode = rawOpenMode === 'loaded_prompts' ? 'active_prompts' : rawOpenMode === 'loaded_subpresets' ? 'active_subpresets' : rawOpenMode;
    if (!opts.forceView && targetView === 'home' && (openMode === 'active_prompts' || openMode === 'active_subpresets')) {
      const loadedName = state.loadedPresetName && state.allNames.includes(state.loadedPresetName)
        ? state.loadedPresetName
        : '';
      if (loadedName) {
        state.view = 'home';
        ensureModalShell();
        openPreset(loadedName).then(() => {
          state.presetTab = openMode === 'active_prompts' ? 'prompts' : 'subpresets';
          renderModalContent(false);
        });
        return;
      }
    }
    const last = state.store.lastViewState || {};
    if (!opts.forceView && targetView === 'home' && openMode === 'remember' && last.view && last.view !== 'home') {
      if (last.view === 'preset' && last.presetName && state.allNames.includes(last.presetName)) {
        state.view = 'home';
        ensureModalShell();
        openPreset(last.presetName).then(() => {
          if (['subpresets', 'prompts', 'regexes', 'replace', 'ai'].includes(last.presetTab)) {
            state.presetTab = last.presetTab;
            renderModalContent(false);
          }
        });
        return;
      }
      if (last.view === 'cross') {
        state.view = 'cross';
        initCrossViewDefaults();
        if (['compare', 'migrate', 'regex', 'wb', 'find', 'batch', 'scope'].includes(last.crossTab)) {
          state.crossTab = last.crossTab;
          if (state.crossTab === 'wb') initCrossWbTab();
        }
        ensureModalShell();
        renderModalContent(false);
        return;
      }
      if (last.view === 'settings') {
        state.view = 'settings';
        ensureModalShell();
        renderModalContent(false);
        return;
      }
    }
    state.view = targetView;
    if (targetView === 'cross') { initCrossViewDefaults(); if (state.crossTab === 'wb') initCrossWbTab(); }
    ensureModalShell();
    renderModalContent(false);
  }

  function hasUnsavedEdits() {
    if (state.view !== 'preset') return false;
    if (state.creatingPrompt && ((state.creatingPrompt.name || '').trim() || (state.creatingPrompt.content || '').trim())) {
      return true;
    }
    if (state.presetTab === 'replace' && state.replaceSubTab === 'single' && state.selectedPromptId) {
      const orig = state.prompts.find((p) => getPromptId(p) === state.selectedPromptId);
      if (orig && (state.singleDraftName !== (orig.name || '') || state.singleDraftContent !== (orig.content || ''))) {
        return true;
      }
    }
    return false;
  }

  function closeModal(fromBackdrop = false) {
    if (fromBackdrop && hasUnsavedEdits()) {
      if (!WIN.confirm('当前有尚未保存的正文修改，确定关闭面板吗？（草稿会暂时保留，重新打开还在）')) {
        return;
      }
    }
    flushPromptPatches();
    state.suiteMenuOpen = false;
    state.isOpen = false;
    state.revealedSubIds.clear();
    const root = DOC.getElementById(ROOT_ID);
    if (root) root.remove();
  }

  async function openPreset(presetName) {
    await flushPromptPatches();
    state.currentPreset = presetName;
    state.view = 'preset';
    state.presetTab = 'subpresets';
    state.editingSubPreset = null;
    state.copyPanelId = null;
    state.copyTargetPresets.clear();
    state.batchPreview = null;
    state.batchScope = 'all';
    state.batchReplaceSelectedIds.clear();
    state.promptColorFilter = '';
    state.expandedPromptActionId = '';
    state.expandedSettingsIds.clear();
    state.expandedPreviewIds.clear();
    state.inlinePreviewDrafts = {};
    state.promptsScrollTop = 0;
    state.singleFindOpen = false;
    state.expandedRegexIds.clear();
    state.regexDrafts = {};
    state.creatingRegex = null;
    state.regexCopyPanelId = null;
    state.regexCopyTargets.clear();
    state.regexBatchMode = false;
    state.regexBatchSelectedIds.clear();
    state.regexBatchCopyOpen = false;
    state.loading = true;
    renderModalContent(false);
    try {
      state.prompts = await PR.getPrompts(presetName);
      state.regexes = await RX.getRegexes(presetName);
      await loadBaiBaiGroupsForPreset(presetName, true);
      if (state.prompts.length > 0) {
        const first = state.prompts.find((p) => !isPlaceholderPrompt(p)) || state.prompts[0];
        const fid = getPromptId(first);
        state.selectedPromptId = fid;
        const dKey = `${presetName}:${fid}`;
        const savedDraft = state.unsavedDrafts[dKey];
        state.singleDraftName = savedDraft ? savedDraft.name : first.name || '';
        state.singleDraftContent = savedDraft ? savedDraft.content : first.content || '';
      } else {
        state.selectedPromptId = null;
        state.singleDraftName = '';
        state.singleDraftContent = '';
      }
    } catch (err) {
      notify(`读取预设失败：${err.message}`, 'error');
      state.prompts = [];
    } finally {
      state.loading = false;
      renderModalContent(false);
    }
  }

  async function refreshCurrentPreset(preserveScroll = true) {
    if (!state.currentPreset) return;
    try {
      state.prompts = await PR.getPrompts(state.currentPreset);
      await loadBaiBaiGroupsForPreset(state.currentPreset, true);
      state.regexes = await RX.getRegexes(state.currentPreset);
      const selected = state.prompts.find((p) => getPromptId(p) === state.selectedPromptId);
      if (selected) {
        state.singleDraftName = selected.name || '';
        state.singleDraftContent = selected.content || '';
      }
    } catch (err) {
      notify(`刷新失败：${err.message}`, 'error');
    }
    renderModalContent(preserveScroll);
  }

  function queuePromptPatch(promptId, patch, targetPreset = state.currentPreset) {
    if (!targetPreset || !promptId) return;
    if (!pendingPromptPatches[targetPreset] || typeof pendingPromptPatches[targetPreset] !== 'object') {
      pendingPromptPatches[targetPreset] = {};
    }
    const prev = pendingPromptPatches[targetPreset][promptId] || {};
    pendingPromptPatches[targetPreset][promptId] = {
      role: patch.role !== undefined ? patch.role : prev.role,
      position: patch.position ? { ...(prev.position || {}), ...patch.position } : prev.position,
      content: patch.content !== undefined ? patch.content : prev.content,
    };
    clearTimeout(inlineSaveTimer);
    inlineSaveTimer = setTimeout(flushPromptPatches, 450);
  }

  async function flushPromptPatches() {
    clearTimeout(inlineSaveTimer);
    const buckets = pendingPromptPatches;
    pendingPromptPatches = {};
    for (const [presetName, patches] of Object.entries(buckets || {})) {
      if (!presetName || !patches || typeof patches !== 'object' || Object.keys(patches).length === 0) continue;
      try {
        await PR.updatePrompts(presetName, (list) =>
          list.map((p) => {
            const pid = getPromptId(p);
            const patch = patches[pid];
            if (!patch) return p;
            const next = { ...p };
            if (patch.role) next.role = patch.role;
            if (patch.position) applyPromptPosition(next, patch.position);
            if (patch.content !== undefined) next.content = patch.content;
            return next;
          })
        );
      } catch (err) {
        notify(`保存条目设置失败：${err.message}`, 'error');
      }
    }
  }

  function cyclePromptRole(promptId) {
    const p = state.prompts.find((item) => getPromptId(item) === promptId);
    if (!p || isPlaceholderPrompt(p)) return;
    const order = ['system', 'user', 'assistant'];
    const nextRole = order[(order.indexOf(getPromptRole(p)) + 1) % order.length];
    p.role = nextRole;
    queuePromptPatch(promptId, { role: nextRole });
    const info = getRoleBadgeInfo(p);
    notify(`角色已切为 ${info.icon} ${info.label}`, 'success');
    renderModalContent(true);
  }

  async function switchLoadedPreset(presetName) {
    const ok = await PR.loadPreset(presetName);
    if (ok) {
      refreshPresetsLite();
      notify(`已切换当前酒馆预设为「${presetName}」`, 'success');
      renderModalContent(true);
    }
  }

  async function togglePromptEnabled(promptId) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const local = state.prompts.find((p) => getPromptId(p) === promptId);
    const nextEnabled = local ? !local.enabled : true;

    const pData = getPresetStoreData(presetName);
    const parentFolder = pData.folders.find((f) => Array.isArray(f.ids) && f.ids.includes(promptId));
    const exclIds = new Set();
    if (nextEnabled && parentFolder && parentFolder.exclusive) {
      parentFolder.ids.forEach((id) => { if (id !== promptId) exclIds.add(id); });
    }
    if (nextEnabled && Array.isArray(pData.rotationPools)) {
      pData.rotationPools.forEach((pl) => {
        normalizeRotationPool(pl);
        if (pl.exclusive && pl.promptIds.includes(promptId)) {
          const pinnedSet = new Set(pl.pinnedIds || []);
          const otherEnabled = pl.promptIds.filter((id) => {
            if (id === promptId) return false;
            const item = state.prompts.find((x) => getPromptId(x) === id);
            return item && item.enabled;
          });
          const excess = otherEnabled.length + 1 - pl.pickCount;
          if (excess > 0) {
            // 优先关闭最早开启且未钉住的条目，保持总数不超过 pickCount
            const nonPinned = otherEnabled.filter((id) => !pinnedSet.has(id));
            const fallback = otherEnabled.filter((id) => pinnedSet.has(id));
            const toClose = [...nonPinned, ...fallback].slice(0, excess);
            toClose.forEach((id) => exclIds.add(id));
          }
        }
      });
    }
    const exclusiveOthers = exclIds.size > 0 ? exclIds : null;

    if (local) local.enabled = nextEnabled;
    if (exclusiveOthers) {
      state.prompts.forEach((item) => {
        if (exclusiveOthers.has(getPromptId(item))) item.enabled = false;
      });
    }
    const didUnmuteFolder = Boolean(nextEnabled && parentFolder && parentFolder.muted);
    if (didUnmuteFolder) {
      parentFolder.muted = false;
      parentFolder.savedStates = {};
      saveStore();
    }

    // 纯单条开关且无需重过滤/互斥联动时，优先就地更新 DOM 与分组计数，彻底避免重绘跳动
    let updatedInPlace = false;
    const canInPlace =
      state.isOpen &&
      state.view === 'preset' &&
      state.presetTab === 'prompts' &&
      !state.batchSelectMode &&
      state.promptFilter !== 'on' &&
      state.promptFilter !== 'off' &&
      !exclusiveOthers &&
      !didUnmuteFolder;
    if (canInPlace) {
      const bodyEl = DOC.getElementById('nnpr-body');
      if (bodyEl) {
        const switches = Array.from(bodyEl.querySelectorAll('.nnpr-switch[data-action="toggle-prompt"]')).filter(
          (el) => el.dataset && el.dataset.id === promptId
        );
        if (switches.length > 0) {
          const delta = nextEnabled ? 1 : -1;
          const touchedSections = new Set();
          switches.forEach((sw) => {
            sw.classList.toggle('on', nextEnabled);
            const sec = sw.closest?.('.nnpr-section');
            if (sec && !touchedSections.has(sec)) {
              touchedSections.add(sec);
              const head = sec.querySelector('.nnpr-section-head');
              if (head && typeof head.innerHTML === 'string') {
                head.innerHTML = head.innerHTML.replace(/（(\d+)\/(\d+)）/, (_, a, b) => {
                  const nextOn = Math.max(0, Math.min(Number(b), Number(a) + delta));
                  return `（${nextOn}/${b}）`;
                });
              }
            }
          });
          updatedInPlace = true;
        }
      }
    }
    if (!updatedInPlace) {
      renderModalContent(true);
    }

    try {
      await PR.updatePrompts(
        presetName,
        (list) =>
          list.map((p) => {
            const pid = getPromptId(p);
            if (pid === promptId) return { ...p, enabled: nextEnabled };
            if (exclusiveOthers && exclusiveOthers.has(pid)) return { ...p, enabled: false };
            return p;
          }),
        { emitPresetChanged: false }
      );
    } catch (err) {
      notify(`切换失败：${err.message}`, 'error');
      await refreshCurrentPreset(true);
    }
  }

  function togglePromptLock(promptId) {
    const pData = getPresetStoreData(state.currentPreset);
    const idx = pData.lockedIds.indexOf(promptId);
    if (idx >= 0) {
      pData.lockedIds.splice(idx, 1);
      notify('已取消常驻锁定', 'info');
    } else {
      pData.lockedIds.push(promptId);
      notify('已常驻锁定（切子方案不会被关）', 'success');
    }
    saveStore();
    renderModalContent(true);
  }

  async function movePrompt(promptId, direction) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const idx = state.prompts.findIndex((p) => getPromptId(p) === promptId);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= state.prompts.length) return;
    const neighborId = getPromptId(state.prompts[targetIdx]);
    try {
      await reorderPromptsInPreset(presetName, {
        ids: [promptId],
        targetId: neighborId,
        position: direction < 0 ? 'before' : 'after',
        label: direction < 0 ? '上移' : '下移',
      });
      renderModalContent(true);
    } catch (err) {
      notify(`移动失败：${err.message}`, 'error');
    }
  }

  async function movePromptAdjacentVisible(promptId, direction) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const root = DOC.getElementById(ROOT_ID);
    const visibleIds = root
      ? Array.from(root.querySelectorAll('.nnpr-row-wrap[data-sort-pid]')).map((el) => el.dataset.sortPid).filter(Boolean)
      : [];
    if (visibleIds.length > 1) {
      const vIdx = visibleIds.indexOf(promptId);
      const dstVIdx = vIdx + direction;
      if (vIdx >= 0 && dstVIdx >= 0 && dstVIdx < visibleIds.length) {
        const neighborId = visibleIds[dstVIdx];
        try {
          await reorderPromptsInPreset(presetName, {
            ids: [promptId],
            targetId: neighborId,
            position: direction < 0 ? 'before' : 'after',
            label: direction < 0 ? '上移' : '下移',
          });
          renderModalContent(true);
          return;
        } catch (err) {
          notify(`移动失败：${err.message}`, 'error');
          return;
        }
      }
    }
    await movePrompt(promptId, direction);
  }

  async function movePromptToEdge(promptId, edge) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const idx = state.prompts.findIndex((p) => getPromptId(p) === promptId);
    if (idx < 0) return;
    if (edge === 'top' && idx === 0) return;
    if (edge === 'bottom' && idx === state.prompts.length - 1) return;

    try {
      await reorderPromptsInPreset(presetName, {
        ids: [promptId],
        position: edge === 'top' ? 'top' : 'bottom',
        label: edge === 'top' ? '置顶' : '置底',
      });
      notify(edge === 'top' ? '已一键置顶' : '已一键置底', 'success');
      renderModalContent(true);
    } catch (err) {
      notify(`操作失败：${err.message}`, 'error');
    }
  }

  let duplicatingPrompt = false;

  async function duplicatePromptBelow(promptId) {
    if (duplicatingPrompt) return;
    const presetName = state.currentPreset;
    if (!presetName) return;
    const src = state.prompts.find((p) => getPromptId(p) === promptId);
    if (src && isProtectedPrompt(src)) {
      notify('系统/占位条目不能重复复制', 'warning');
      return;
    }
    duplicatingPrompt = true;
    try {
      await preloadBaiBaiGroupsForPresets([presetName]);
      const bbCached = state.baibaiGroupsCache[presetName];
      const bbGroupId = bbCached?.prompts?.[promptId]?.groupId || '';
      const bbGroup = bbGroupId
        ? (Array.isArray(bbCached?.groups) ? bbCached.groups.find((g) => g.id === bbGroupId) : null)
        : (Array.isArray(bbCached?.groups) ? bbCached.groups.find((g) => Array.isArray(g.promptIds) && g.promptIds.includes(promptId)) : null);

      let newId = '';
      await PR.updatePrompts(
        presetName,
        (list) => {
          const idx = list.findIndex((p) => getPromptId(p) === promptId);
          if (idx < 0) return list;
          const copy = list.slice();
          const cloned = clonePromptForTarget(copy[idx], copy, ' (副本)', false);
          newId = getPromptId(cloned);
          copy.splice(idx + 1, 0, cloned);
          return copy;
        },
        { deferRefresh: Boolean(bbGroup) }
      );

      if (newId) {
        if (bbGroup) {
          await assignPromptsToBaiBaiGroup(presetName, [newId], {
            mode: 'existing',
            groupId: bbGroup.id,
            groupName: bbGroup.name,
            createIfMissing: true,
          });
        }
        const pData = getPresetStoreData(presetName);
        let storeChanged = false;
        if (Array.isArray(pData.folders)) {
          for (const f of pData.folders) {
            if (!Array.isArray(f.ids)) continue;
            const fIdx = f.ids.indexOf(promptId);
            if (fIdx >= 0 && !f.ids.includes(newId)) {
              f.ids.splice(fIdx + 1, 0, newId);
              storeChanged = true;
            }
          }
        }
        if (pData.colorTags && typeof pData.colorTags === 'object' && pData.colorTags[promptId]) {
          pData.colorTags[newId] = pData.colorTags[promptId];
          storeChanged = true;
        }
        if (storeChanged) saveStore();
      }

      state.copyPanelId = null;
      notify('已复制到该条目下方', 'success');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`复制失败：${err.message}`, 'error');
    } finally {
      duplicatingPrompt = false;
    }
  }

  async function copyPromptToTargetPresets(promptId) {
    const prompt = state.prompts.find((p) => getPromptId(p) === promptId);
    const targets = Array.from(state.copyTargetPresets);
    if (!prompt || targets.length === 0) {
      notify('请先勾选至少一个目标预设', 'warning');
      return;
    }
    if (isProtectedPrompt(prompt)) {
      notify('系统/占位条目请使用「跨预设缝合对比」覆盖内容，不可重复添加', 'warning');
      return;
    }

    if (state.copyBaiBaiChoice === 'new' && !state.copyBaiBaiNewName.trim()) {
      notify('请填写要新建的柏宝箱分组文件夹名称', 'warning');
      return;
    }
    await preloadBaiBaiGroupsForPresets(targets);

    let okCount = 0;
    let groupedName = '';
    for (const targetPreset of targets) {
      try {
        const grpSpec = resolveBaiBaiChoiceToSpec(state.copyBaiBaiChoice, state.copyBaiBaiNewName, targetPreset);
        const grpMemberIds = getGroupMemberIdSet(targetPreset, grpSpec);
        let insertedId = '';
        await PR.updatePrompts(
          targetPreset,
          (list) => {
            if (targetPreset === state.currentPreset) {
              const copy = list.slice();
              const cloned = clonePromptForTarget(prompt, copy, ' (副本)', false);
              insertedId = getPromptId(cloned);
              if (grpMemberIds.size > 0) {
                let lastIdx = -1;
                for (let i = 0; i < copy.length; i++) {
                  if (grpMemberIds.has(getPromptId(copy[i]))) lastIdx = i;
                }
                if (lastIdx >= 0) copy.splice(lastIdx + 1, 0, cloned);
                else copy.push(cloned);
              } else {
                copy.push(cloned);
              }
              return copy;
            }
            const res = insertPromptByRelativeOrder(list, state.prompts, prompt, true, grpMemberIds);
            insertedId = res.insertedId || '';
            return res.list;
          },
          { deferRefresh: grpSpec.mode !== 'none' }
        );
        if (insertedId && grpSpec.mode !== 'none') {
          const gName = await assignPromptsToBaiBaiGroup(targetPreset, [insertedId], grpSpec);
          if (gName) groupedName = gName;
        }
        okCount++;
      } catch (err) {
        console.error(`[NNPR] 复制到 ${targetPreset} 失败:`, err);
      }
    }

    state.copyPanelId = null;
    state.copyTargetPresets.clear();
    state.copyTargetSearch = '';
    notify(
      groupedName
        ? `已复制到 ${okCount} 个预设，并放入柏宝箱分组「${groupedName}」`
        : `已按相对顺序复制到 ${okCount} 个预设`,
      'success'
    );
    await refreshCurrentPreset(true);
  }

  async function copyTextToClipboard(text) {
    const str = String(text ?? '');
    try {
      const clip = WIN.navigator?.clipboard || navigator?.clipboard;
      if (clip && typeof clip.writeText === 'function') {
        await clip.writeText(str);
        return true;
      }
    } catch {
      // fallback
    }
    try {
      const ta = DOC.createElement('textarea');
      ta.value = str;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      ta.style.opacity = '0';
      DOC.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, str.length);
      const ok = DOC.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  async function copyPromptAsPlainText(promptId, mode = 'full') {
    const p = state.prompts.find((item) => getPromptId(item) === promptId);
    if (!p) return;
    const title = (p.name || '').trim();
    const content = p.content || '';
    const text =
      mode === 'content'
        ? content
        : title && content
        ? `【${title}】\n${content}`
        : title
        ? `【${title}】`
        : content;
    if (!text) {
      notify('该条目没有可复制的文本内容', 'warning');
      return;
    }
    const ok = await copyTextToClipboard(text);
    notify(
      ok ? (mode === 'content' ? '已复制条目正文到剪贴板' : '已复制标题与正文到剪贴板') : '复制失败，请检查浏览器剪贴板权限',
      ok ? 'success' : 'error'
    );
  }

  function splitLocalBatchText(rawText, opts = {}) {
    const text = String(rawText || '').replace(/\r\n/g, '\n').trim();
    if (!text) return [];
    const mode = opts.mode || 'smart';
    const keepHeader = opts.keepHeader !== false;
    const keepXmlTag = opts.keepXmlTag !== false;
    const customDelim = String(opts.customDelim ?? '===').trim();

    const extractXmlBlocks = (src) => {
      const blocks = [];
      const openRe = /<([A-Za-z0-9_\u4e00-\u9fa5:-]+)(?:\s[^<>]*)?>/g;
      let cursor = 0;
      while (cursor < src.length) {
        openRe.lastIndex = cursor;
        const m = openRe.exec(src);
        if (!m) break;
        const tag = m[1];
        const startIdx = m.index;
        const innerStart = openRe.lastIndex;
        const closeStr = `</${tag}>`;
        const closeIdx = src.indexOf(closeStr, innerStart);
        if (closeIdx < 0) {
          cursor = innerStart;
          continue;
        }
        const fullEnd = closeIdx + closeStr.length;
        const fullBlock = src.slice(startIdx, fullEnd).trim();
        const innerBody = src.slice(innerStart, closeIdx).trim();
        blocks.push({
          name: tag,
          content: keepXmlTag ? fullBlock : innerBody,
          len: fullBlock.length,
        });
        cursor = fullEnd;
      }
      return blocks;
    };

    const splitByMarkdown = (src) => {
      const lines = src.split('\n');
      const out = [];
      let curName = '';
      let curLines = [];
      let hasHeader = false;
      const flush = () => {
        const body = curLines.join('\n').trim();
        if (!body && !curName) return;
        out.push({
          name: curName || `未命名片段 ${out.length + 1}`,
          content: body || curName,
        });
      };
      for (const line of lines) {
        const hm = line.match(/^(#{1,3})\s+(.+?)\s*$/);
        if (hm) {
          if (curLines.length > 0 || hasHeader) flush();
          curName = hm[2].trim();
          hasHeader = true;
          curLines = keepHeader ? [line] : [];
        } else {
          curLines.push(line);
        }
      }
      if (curLines.length > 0 || hasHeader) flush();
      return out;
    };

    const splitByDelimiter = (src, delim) => {
      let chunks = [];
      if (!delim || delim === 'blank') {
        chunks = src.split(/\n\s*\n+/);
      } else if (delim === '===' || delim === '---') {
        chunks = src.split(/^\s*(?:={3,}|-{3,})\s*$/m);
      } else {
        const esc = delim.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        chunks = src.split(new RegExp(`^\\s*${esc}\\s*$`, 'm'));
      }
      return chunks
        .map((c) => c.trim())
        .filter(Boolean)
        .map((chunk, idx) => {
          const lines = chunk.split('\n');
          const firstLine = (lines[0] || '').trim();
          const cleanTitle = firstLine.replace(/^#{1,6}\s+/, '').replace(/^[【\[]|[】\]]$/g, '').trim().slice(0, 40) || `分段 ${idx + 1}`;
          const body = keepHeader || lines.length <= 1 ? chunk : lines.slice(1).join('\n').trim() || chunk;
          return { name: cleanTitle, content: body };
        });
    };

    let items = [];
    if (mode === 'xml') {
      items = extractXmlBlocks(text);
    } else if (mode === 'markdown') {
      items = splitByMarkdown(text);
    } else if (mode === 'delimiter') {
      items = splitByDelimiter(text, customDelim);
    } else {
      // smart: 防止文内偶发 1 对小 XML 标签误截断整篇文档
      const xmlBlocks = extractXmlBlocks(text);
      const xmlCoverage = xmlBlocks.reduce((s, b) => s + b.len, 0) / Math.max(1, text.length);
      const mdHeadings = text.match(/^#{1,3}\s+.+$/gm) || [];
      const delimMatches = text.match(/^\s*(?:={3,}|-{3,})\s*$/gm) || [];
      if (xmlBlocks.length >= 2 && xmlCoverage >= 0.45) {
        items = xmlBlocks;
      } else if (mdHeadings.length >= 2 || (mdHeadings.length === 1 && /^#{1,3}\s+/.test(text))) {
        items = splitByMarkdown(text);
      } else if (delimMatches.length >= 1) {
        items = splitByDelimiter(text, '===');
      } else {
        const blankChunks = splitByDelimiter(text, 'blank');
        items = blankChunks.length >= 2 ? blankChunks : [{ name: text.split('\n')[0].replace(/^#{1,6}\s+/, '').slice(0, 32) || '新建条目 1', content: text }];
      }
    }

    return items
      .filter((it) => it && String(it.content || '').trim())
      .map((it, idx) => ({
        id: 'bn_' + idx + '_' + Math.random().toString(36).slice(2, 6),
        selected: true,
        name: String(it.name || `条目 ${idx + 1}`).trim(),
        content: String(it.content || '').trim(),
      }));
  }

  let batchNewPreviewTimer = null;

  function renderBatchNewPreviewInnerHtml(d) {
    const items = Array.isArray(d?.batchItems) ? d.batchItems : [];
    const selectedItems = items.filter((it) => it.selected);
    const totalTok = selectedItems.reduce((s, it) => s + estimateTokens(it.content || ''), 0);
    return `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; padding-top:2px;">
        <span class="nnpr-muted" style="font-size:11.5px;">已拆分 <b>${items.length}</b> 条 · 已勾选 <b>${selectedItems.length}</b> 条 · 约 ~${totalTok}t</span>
        <div style="display:flex; gap:5px;">
          <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-new-refresh">🔄 重拆预览</button>
          <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-new-select-all">全选</button>
          <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-new-select-none">全不选</button>
        </div>
      </div>
      ${
        items.length > 0
          ? `<div style="display:flex; flex-direction:column; gap:6px; max-height:280px; overflow-y:auto;">
              ${items
                .map(
                  (it, idx) => `
                    <div style="padding:7px 9px; border-radius:10px; background:var(--nn-bg-soft); border:1px solid var(--nn-border); display:flex; flex-direction:column; gap:5px;">
                      <div style="display:flex; align-items:center; gap:6px;">
                        <input type="checkbox" class="nnpr-batch-new-chk" data-idx="${idx}" ${it.selected ? 'checked' : ''} />
                        <input type="text" class="nnpr-input nnpr-batch-new-title-in" data-idx="${idx}" value="${escapeHtml(it.name)}" style="flex:1; min-height:30px; font-size:12.5px;" />
                        <span class="nnpr-badge" style="font-size:10.5px; flex-shrink:0;">${it.content.length}字 · ~${estimateTokens(it.content)}t</span>
                      </div>
                      <details style="font-size:11.5px;">
                        <summary class="nnpr-muted" style="cursor:pointer;">展开正文预览</summary>
                        <pre style="white-space:pre-wrap; word-break:break-word; margin:4px 0 0; padding:6px; border-radius:8px; background:rgba(0,0,0,0.16); max-height:140px; overflow:auto; font-size:11.5px;">${escapeHtml(it.content)}</pre>
                      </details>
                    </div>
                  `
                )
                .join('')}
            </div>`
          : `<div class="nnpr-muted" style="text-align:center; padding:8px; font-size:12px;">粘贴文本后自动实时预览拆分结果（离线 0 Token）</div>`
      }
    `;
  }

  function updateBatchNewPreviewDom() {
    const d = state.creatingPrompt;
    if (!d || d.mode !== 'batch') return;
    const root = DOC.getElementById(ROOT_ID);
    if (!root) return;
    const box = root.querySelector('#nnpr-batch-new-preview-box');
    if (box) box.innerHTML = renderBatchNewPreviewInnerHtml(d);
    const submitBtn = root.querySelector('#nnpr-batch-new-submit-btn');
    if (submitBtn && !d.submitting) {
      const selCnt = (d.batchItems || []).filter((it) => it.selected).length;
      submitBtn.disabled = selCnt === 0;
      submitBtn.textContent = `📥 确认写入 (${selCnt}条)`;
    }
  }

  function scheduleBatchNewPreviewUpdate(delayMs = 150) {
    if (batchNewPreviewTimer) clearTimeout(batchNewPreviewTimer);
    batchNewPreviewTimer = setTimeout(() => {
      batchNewPreviewTimer = null;
      refreshBatchNewPreview();
      updateBatchNewPreviewDom();
    }, delayMs);
  }

  function refreshBatchNewPreview() {
    const d = state.creatingPrompt;
    if (!d) return;
    d.batchItems = splitLocalBatchText(d.batchRawText, {
      mode: d.batchSplitMode,
      keepHeader: d.batchKeepHeader,
      keepXmlTag: d.batchKeepXmlTag,
      customDelim: d.batchCustomDelim,
    });
  }

  async function submitBatchNewPrompts() {
    const presetName = state.currentPreset;
    const d = state.creatingPrompt;
    if (!presetName || !d || d.submitting) return;
    const chosen = (d.batchItems || []).filter((it) => it.selected && String(it.content || '').trim());
    if (chosen.length === 0) {
      notify('请先粘贴文本并勾选至少 1 条要写入的拆分结果', 'warning');
      return;
    }
    if (d.batchBaiBaiChoice === 'new' && !String(d.batchBaiBaiNewName || '').trim()) {
      notify('请填写要新建的柏宝箱分组文件夹名称', 'warning');
      return;
    }
    if (d.batchPoolChoice === 'new' && !String(d.batchPoolNewName || '').trim()) {
      notify('请填写要新建的轮换池名称', 'warning');
      return;
    }

    d.submitting = true;
    const submitBtn = DOC.getElementById(ROOT_ID)?.querySelector('#nnpr-batch-new-submit-btn');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '写入中...'; }

    await preloadBaiBaiGroupsForPresets([presetName]);
    const grpSpec = resolveBaiBaiChoiceToSpec(d.batchBaiBaiChoice, d.batchBaiBaiNewName, presetName);
    const grpMemberIds = getGroupMemberIdSet(presetName, grpSpec);
    const parsedDepth = Number.parseInt(d.depth, 10);
    const parsedOrder = Number.parseInt(d.order, 10);
    const depthNum = Number.isFinite(parsedDepth) ? parsedDepth : 4;
    const orderNum = Number.isFinite(parsedOrder) ? parsedOrder : 100;
    const roleVal = ['system', 'user', 'assistant'].includes(d.role) ? d.role : 'system';
    const posType = d.posType === 'in_chat' ? 'in_chat' : 'relative';
    const enabledVal = d.batchEnabled !== false;
    const createdIds = [];

    try {
      await PR.updatePrompts(
        presetName,
        (list) => {
          const cur = list.slice();
          chosen.forEach((it, idx) => {
            const newId = genUniquePromptId(cur);
            const item = {
              id: newId,
              identifier: newId,
              name: String(it.name || `批量条目 ${idx + 1}`).trim(),
              enabled: enabledVal,
              role: roleVal,
              content: String(it.content || ''),
            };
            applyPromptPosition(item, { type: posType, depth: depthNum, order: orderNum });
            if (grpMemberIds.size > 0) {
              let lastIdx = -1;
              for (let i = 0; i < cur.length; i++) {
                if (grpMemberIds.has(getPromptId(cur[i]))) lastIdx = i;
              }
              if (lastIdx >= 0) cur.splice(lastIdx + 1, 0, item);
              else cur.push(item);
            } else if (d.insertAt === 'top') {
              cur.splice(idx, 0, item);
            } else {
              cur.push(item);
            }
            createdIds.push(newId);
            grpMemberIds.add(newId);
          });
          return cur;
        },
        { deferRefresh: grpSpec.mode !== 'none' }
      );

      let groupedName = '';
      if (createdIds.length > 0 && grpSpec.mode !== 'none') {
        groupedName = (await assignPromptsToBaiBaiGroup(presetName, createdIds, grpSpec)) || '';
      }

      let poolNote = '';
      if (createdIds.length > 0 && d.batchPoolChoice && d.batchPoolChoice !== '__none__') {
        const pData = getPresetStoreData(presetName);
        if (!Array.isArray(pData.rotationPools)) pData.rotationPools = [];
        if (d.batchPoolChoice === 'new') {
          const newPool = normalizeRotationPool({
            id: 'rp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 5),
            name: String(d.batchPoolNewName || '').trim(),
            promptIds: createdIds.slice(),
            pickCount: 1,
            exclusive: true,
            noRepeat: true,
            usedIds: [],
            pinnedIds: [],
          });
          pData.rotationPools.push(newPool);
          state.activeRotationPoolId = newPool.id;
          saveStore();
          poolNote = `，并加入新建轮换池「${newPool.name}」`;
        } else if (d.batchPoolChoice.startsWith('pool:')) {
          const poolId = d.batchPoolChoice.slice(5);
          const pl = pData.rotationPools.find((x) => x.id === poolId);
          if (pl) {
            normalizeRotationPool(pl);
            pl.promptIds = Array.from(new Set([...pl.promptIds, ...createdIds]));
            pl.ids = pl.promptIds;
            saveStore();
            poolNote = `，并加入轮换池「${pl.name}」`;
          }
        }
      }

      state.creatingPrompt = null;
      notify(
        `已 0 Token 批量创建 ${createdIds.length} 条预设条目${groupedName ? `，归入柏宝箱分组「${groupedName}」` : ''}${poolNote}`,
        'success'
      );
      await refreshCurrentPreset(true);
    } catch (err) {
      if (state.creatingPrompt) state.creatingPrompt.submitting = false;
      const btn = DOC.getElementById(ROOT_ID)?.querySelector('#nnpr-batch-new-submit-btn');
      if (btn) {
        const selCnt = (state.creatingPrompt?.batchItems || []).filter((it) => it.selected).length;
        btn.disabled = selCnt === 0;
        btn.textContent = `📥 确认写入 (${selCnt}条)`;
      }
      notify(`批量新建失败：${err.message}`, 'error');
    }
  }

  function startNewPrompt() {
    state.copyPanelId = null;
    state.creatingPrompt = {
      mode: 'single',
      name: '',
      role: 'system',
      posType: 'relative',
      depth: 4,
      order: 100,
      content: '',
      insertAt: 'bottom',
      insertAnchorId: '',
      folderId: '',
      batchRawText: '',
      batchSplitMode: 'smart',
      batchCustomDelim: '===',
      batchUseCustomDelim: false,
      submitting: false,
      batchKeepHeader: true,
      batchKeepXmlTag: true,
      batchEnabled: true,
      batchBaiBaiChoice: '__none__',
      batchBaiBaiNewName: '',
      batchPoolChoice: '__none__',
      batchPoolNewName: '',
      batchItems: [],
    };
    if (state.currentPreset) {
      preloadBaiBaiGroupsForPresets([state.currentPreset]).then(() => {
        if (state.creatingPrompt) renderModalContent(true);
      });
    }
    renderModalContent(false);
  }

  function applyNewPromptTemplate(tpl) {
    if (!state.creatingPrompt) return;
    if (tpl === 'blank') {
      state.creatingPrompt.role = 'system';
      state.creatingPrompt.posType = 'relative';
      state.creatingPrompt.content = '';
    } else if (tpl === 'style') {
      state.creatingPrompt.role = 'system';
      state.creatingPrompt.posType = 'relative';
      state.creatingPrompt.content = '<writing_style>\n- 文风要求：\n- 节奏与细节：\n</writing_style>';
    } else if (tpl === 'depth') {
      state.creatingPrompt.role = 'system';
      state.creatingPrompt.posType = 'in_chat';
      state.creatingPrompt.depth = 1;
      state.creatingPrompt.order = 100;
      if (!state.creatingPrompt.content) {
        state.creatingPrompt.content = '[System Note: ]';
      }
    }
    renderModalContent(true);
  }

  async function submitNewPrompt() {
    const presetName = state.currentPreset;
    const draft = state.creatingPrompt;
    if (!presetName || !draft) return;

    const cleanName = (draft.name || '').trim();
    if (!cleanName && !(draft.content || '').trim()) {
      notify('请至少填写条目标题或正文内容', 'warning');
      return;
    }

    let createdId = '';
    try {
      await PR.updatePrompts(presetName, (list) => {
        const copy = list.slice();
        createdId = genUniquePromptId(copy);
        const depthNum = Number.isFinite(parseInt(draft.depth, 10)) ? parseInt(draft.depth, 10) : 4;
        const orderNum = Number.isFinite(parseInt(draft.order, 10)) ? parseInt(draft.order, 10) : 100;
        const newPrompt = {
          id: createdId,
          name: cleanName || '新提示词条目',
          enabled: true,
          role: draft.role || 'system',
          position:
            draft.posType === 'in_chat'
              ? { type: 'in_chat', depth: depthNum, order: orderNum }
              : { type: 'relative' },
          content: draft.content || '',
        };
        if (draft.insertAt === 'top') {
          copy.unshift(newPrompt);
        } else if ((draft.insertAt === 'before' || draft.insertAt === 'after') && draft.insertAnchorId) {
          const aIdx = copy.findIndex((p) => getPromptId(p) === draft.insertAnchorId);
          if (aIdx >= 0) copy.splice(draft.insertAt === 'before' ? aIdx : aIdx + 1, 0, newPrompt);
          else copy.push(newPrompt);
        } else {
          copy.push(newPrompt);
        }
        return copy;
      });
      if (createdId && (draft.insertAt === 'before' || draft.insertAt === 'after') && draft.insertAnchorId) {
        await reorderPromptsInPreset(presetName, {
          ids: [createdId],
          targetId: draft.insertAnchorId,
          position: draft.insertAt,
          recordUndo: false,
        });
      }
      if (draft.folderId && createdId) {
        const pData = getPresetStoreData(presetName);
        const folder = pData.folders.find((f) => f.id === draft.folderId);
        if (folder && Array.isArray(folder.ids) && !folder.ids.includes(createdId)) {
          folder.ids.push(createdId);
          saveStore();
        }
      }
      state.creatingPrompt = null;
      notify(`已新建条目「${cleanName || '新提示词条目'}」`, 'success');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`新建条目失败：${err.message}`, 'error');
    }
  }

  async function deleteSinglePrompt(promptId) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const target = state.prompts.find((p) => getPromptId(p) === promptId);
    if (!target) return;
    if (isProtectedPrompt(target)) {
      notify('系统/占位条目受保护不可删除，如需停用请关闭左侧开关', 'warning');
      return;
    }
    const label = target.name || promptId;
    if (!WIN.confirm(`确定要永久删除条目「${label}」吗？删除后无法恢复。`)) return;

    try {
      await PR.updatePrompts(presetName, (list) => list.filter((p) => getPromptId(p) !== promptId));
      const pData = getPresetStoreData(presetName);
      pData.lockedIds = pData.lockedIds.filter((id) => id !== promptId);
      pData.subPresets.forEach((sp) => {
        if (sp.rules && promptId in sp.rules) delete sp.rules[promptId];
      });
      pData.folders.forEach((f) => {
        if (Array.isArray(f.ids)) f.ids = f.ids.filter((id) => id !== promptId);
        if (f.savedStates && promptId in f.savedStates) delete f.savedStates[promptId];
      });
      saveStore();
      state.expandedSettingsIds.delete(promptId);
      if (state.copyPanelId === promptId) state.copyPanelId = null;
      state.batchSelectedIds.delete(promptId);
      notify(`已删除条目「${label}」`, 'info');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`删除失败：${err.message}`, 'error');
    }
  }

  async function batchModifyPrompts(mode) {
    const presetName = state.currentPreset;
    const ids = new Set(state.batchSelectedIds);
    if (!presetName || ids.size === 0) {
      notify('请先勾选至少一条提示词', 'warning');
      return;
    }
    try {
      await PR.updatePrompts(presetName, (list) =>
        list.map((p) => {
          const pid = getPromptId(p);
          if (!ids.has(pid)) return p;
          if (mode === 'on') return { ...p, enabled: true };
          if (mode === 'off') return { ...p, enabled: false };
          if ((mode === 'system' || mode === 'user' || mode === 'assistant') && !isPlaceholderPrompt(p)) {
            return { ...p, role: mode };
          }
          return p;
        })
      );
      const msgMap = {
        on: `已批量开启 ${ids.size} 条`,
        off: `已批量关闭 ${ids.size} 条`,
        system: `已将选中条切为 System`,
        user: `已将选中条切为 User`,
        assistant: `已将选中条切为 AI`,
      };
      notify(msgMap[mode] || '批量操作完成', 'success');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`批量操作失败：${err.message}`, 'error');
    }
  }

  async function batchDeletePrompts() {
    const presetName = state.currentPreset;
    const deletableIds = new Set();
    let skippedProtected = 0;
    state.prompts.forEach((p) => {
      const pid = getPromptId(p);
      if (!state.batchSelectedIds.has(pid)) return;
      if (isProtectedPrompt(p)) skippedProtected++;
      else deletableIds.add(pid);
    });
    if (deletableIds.size === 0) {
      notify(skippedProtected > 0 ? '选中的全是受保护的系统/占位条目，不可删除' : '请先勾选条目', 'warning');
      return;
    }
    const tip = skippedProtected > 0 ? `（已自动跳过 ${skippedProtected} 条系统/占位条目）` : '';
    if (!WIN.confirm(`确定要永久删除 ${deletableIds.size} 条提示词吗？${tip} 删除后无法恢复！`)) return;

    try {
      await PR.updatePrompts(presetName, (list) => list.filter((p) => !deletableIds.has(getPromptId(p))));
      const pData = getPresetStoreData(presetName);
      pData.lockedIds = pData.lockedIds.filter((id) => !deletableIds.has(id));
      pData.subPresets.forEach((sp) => {
        if (sp.rules) deletableIds.forEach((id) => delete sp.rules[id]);
      });
      pData.folders.forEach((f) => {
        if (Array.isArray(f.ids)) f.ids = f.ids.filter((id) => !deletableIds.has(id));
        if (f.savedStates) deletableIds.forEach((id) => delete f.savedStates[id]);
      });
      saveStore();
      state.batchSelectedIds.clear();
      notify(`已批量删除 ${deletableIds.size} 条提示词`, 'info');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`批量删除失败：${err.message}`, 'error');
    }
  }

  async function batchCopyPromptsToPresets() {
    const selectedPrompts = state.prompts.filter(
      (p) => state.batchSelectedIds.has(getPromptId(p)) && !isProtectedPrompt(p)
    );
    const targets = Array.from(state.batchCopyTargets);
    if (selectedPrompts.length === 0 || targets.length === 0) {
      notify('请先勾选普通提示词条目与目标预设', 'warning');
      return;
    }

    if (state.batchCopyBaiBaiChoice === 'new' && !state.batchCopyBaiBaiNewName.trim()) {
      notify('请填写要新建的柏宝箱分组文件夹名称', 'warning');
      return;
    }
    await preloadBaiBaiGroupsForPresets(targets);

    let okCount = 0;
    let groupedName = '';
    for (const targetPreset of targets) {
      try {
        const grpSpec = resolveBaiBaiChoiceToSpec(state.batchCopyBaiBaiChoice, state.batchCopyBaiBaiNewName, targetPreset);
        const grpMemberIds = getGroupMemberIdSet(targetPreset, grpSpec);
        const insertedIds = [];
        await PR.updatePrompts(
          targetPreset,
          (list) => {
            let cur = list.slice();
            for (const prompt of selectedPrompts) {
              if (targetPreset === state.currentPreset) {
                const cloned = clonePromptForTarget(prompt, cur, ' (副本)', false);
                const cid = getPromptId(cloned);
                if (grpMemberIds.size > 0) {
                  let lastIdx = -1;
                  for (let i = 0; i < cur.length; i++) {
                    if (grpMemberIds.has(getPromptId(cur[i]))) lastIdx = i;
                  }
                  if (lastIdx >= 0) cur.splice(lastIdx + 1, 0, cloned);
                  else cur.push(cloned);
                } else {
                  cur.push(cloned);
                }
                insertedIds.push(cid);
                grpMemberIds.add(cid);
              } else {
                const r = insertPromptByRelativeOrder(cur, state.prompts, prompt, true, grpMemberIds);
                cur = r.list;
                if (r.insertedId) {
                  insertedIds.push(r.insertedId);
                  grpMemberIds.add(r.insertedId);
                }
              }
            }
            return cur;
          },
          { deferRefresh: grpSpec.mode !== 'none' }
        );
        if (insertedIds.length > 0 && grpSpec.mode !== 'none') {
          const gName = await assignPromptsToBaiBaiGroup(targetPreset, insertedIds, grpSpec);
          if (gName) groupedName = gName;
        }
        okCount++;
      } catch (err) {
        console.error(`[NNPR] 批量复制到 ${targetPreset} 失败:`, err);
      }
    }

    state.batchCopyOpen = false;
    state.batchCopyTargets.clear();
    state.batchCopySearch = '';
    notify(
      groupedName
        ? `已将 ${selectedPrompts.length} 条复制到 ${okCount} 个预设，并放入柏宝箱分组「${groupedName}」`
        : `已按相对顺序将 ${selectedPrompts.length} 条复制到 ${okCount} 个预设`,
      'success'
    );
    await refreshCurrentPreset(true);
  }

  // ===== 本地文件夹分组（记状态总开关 + 可选单选互斥） =====
  function startNewFolder() {
    const pData = getPresetStoreData(state.currentPreset);
    state.creatingPrompt = null;
    state.batchSelectMode = false;
    state.copyPanelId = null;
    state.folderPromptSearch = '';
    state.editingFolder = {
      id: 'f_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      name: `分组 ${pData.folders.length + 1}`,
      exclusive: false,
      ids: new Set(),
      isNew: true,
    };
    renderModalContent(false);
  }

  function startEditFolder(folderId) {
    const pData = getPresetStoreData(state.currentPreset);
    const f = pData.folders.find((item) => item.id === folderId);
    if (!f) return;
    state.creatingPrompt = null;
    state.batchSelectMode = false;
    state.copyPanelId = null;
    state.folderPromptSearch = '';
    state.editingFolder = {
      id: f.id,
      name: f.name || '',
      exclusive: Boolean(f.exclusive),
      ids: new Set(Array.isArray(f.ids) ? f.ids : []),
      isNew: false,
    };
    renderModalContent(false);
  }

  function saveEditingFolder() {
    const draft = state.editingFolder;
    if (!draft) return;
    const cleanName = (draft.name || '').trim() || '未命名文件夹';
    const pData = getPresetStoreData(state.currentPreset);
    const idArr = Array.from(draft.ids);

    pData.folders.forEach((f) => {
      if (f.id !== draft.id && Array.isArray(f.ids)) {
        f.ids = f.ids.filter((id) => !draft.ids.has(id));
      }
    });

    if (draft.isNew) {
      pData.folders.push({
        id: draft.id,
        name: cleanName,
        exclusive: Boolean(draft.exclusive),
        ids: idArr,
        collapsed: true,
        muted: false,
        savedStates: {},
      });
    } else {
      const idx = pData.folders.findIndex((f) => f.id === draft.id);
      if (idx >= 0) {
        pData.folders[idx] = {
          ...pData.folders[idx],
          name: cleanName,
          exclusive: Boolean(draft.exclusive),
          ids: idArr,
        };
      }
    }
    saveStore();
    state.editingFolder = null;
    notify(`文件夹「${cleanName}」已保存`, 'success');
    renderModalContent(true);
  }

  function deleteFolder(folderId) {
    const pData = getPresetStoreData(state.currentPreset);
    const f = pData.folders.find((item) => item.id === folderId);
    if (!f) return;
    if (!WIN.confirm(`确定解散文件夹「${f.name}」吗？（不会删除里面的提示词，它们会回到未分组列表）`)) return;
    pData.folders = pData.folders.filter((item) => item.id !== folderId);
    saveStore();
    if (state.editingFolder && state.editingFolder.id === folderId) state.editingFolder = null;
    notify(`已解散文件夹「${f.name}」`, 'info');
    renderModalContent(true);
  }

  function moveFolder(folderId, direction) {
    const pData = getPresetStoreData(state.currentPreset);
    const idx = pData.folders.findIndex((f) => f.id === folderId);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= pData.folders.length) return;
    const [item] = pData.folders.splice(idx, 1);
    pData.folders.splice(targetIdx, 0, item);
    saveStore();
    renderModalContent(true);
  }

  function toggleFolderCollapse(folderId) {
    const pData = getPresetStoreData(state.currentPreset);
    const f = pData.folders.find((item) => item.id === folderId);
    if (!f) return;
    f.collapsed = !f.collapsed;
    saveStore();
    renderModalContent(true);
  }

  async function toggleFolderMaster(folderId) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const pData = getPresetStoreData(presetName);
    const f = pData.folders.find((item) => item.id === folderId);
    if (!f) return;
    const idSet = new Set(Array.isArray(f.ids) ? f.ids : []);
    if (idSet.size === 0) {
      notify('该文件夹里还没有条目', 'warning');
      return;
    }

    const members = state.prompts.filter((p) => idSet.has(getPromptId(p)));
    if (members.length === 0) return;

    if (!f.muted) {
      const snap = {};
      members.forEach((p) => {
        snap[getPromptId(p)] = Boolean(p.enabled);
      });
      f.savedStates = snap;
      f.muted = true;
      saveStore();

      members.forEach((p) => {
        p.enabled = false;
      });
      renderModalContent(true);

      try {
        await PR.updatePrompts(presetName, (list) =>
          list.map((p) => (idSet.has(getPromptId(p)) ? { ...p, enabled: false } : p))
        );
        notify(`已关闭「${f.name}」（已记住原开关状态）`, 'info');
      } catch (err) {
        notify(`操作失败：${err.message}`, 'error');
        await refreshCurrentPreset(true);
      }
    } else {
      const saved = f.savedStates || {};
      const nextStateMap = {};
      let keptFirst = false;
      members.forEach((p) => {
        const pid = getPromptId(p);
        let on = Boolean(saved[pid]);
        if (f.exclusive && on) {
          if (keptFirst) on = false;
          else keptFirst = true;
        }
        nextStateMap[pid] = on;
      });

      f.muted = false;
      f.savedStates = {};
      saveStore();

      members.forEach((p) => {
        p.enabled = nextStateMap[getPromptId(p)];
      });
      renderModalContent(true);

      try {
        await PR.updatePrompts(presetName, (list) =>
          list.map((p) => (idSet.has(getPromptId(p)) ? { ...p, enabled: Boolean(nextStateMap[getPromptId(p)]) } : p))
        );
        notify(`已恢复「${f.name}」的开关状态`, 'success');
      } catch (err) {
        notify(`操作失败：${err.message}`, 'error');
        await refreshCurrentPreset(true);
      }
    }
  }

  // ===== 跨预设缝合对比、相对顺序补齐、查找与批量替换 =====
  function getActiveScanPool() {
    const cfg = state.store.scanConfig || { mode: 'whitelist', whitelist: [], blacklist: [] };
    const allSet = new Set(state.allNames);
    if (cfg.mode === 'whitelist') {
      return (cfg.whitelist || []).filter((n) => allSet.has(n));
    }
    if (cfg.mode === 'blacklist') {
      const bl = new Set(cfg.blacklist || []);
      return state.allNames.filter((n) => !bl.has(n));
    }
    return state.allNames.slice();
  }

  function initCrossViewDefaults() {
    refreshPresetsLite();
    const pool = getActiveScanPool();
    if (!state.crossRefPreset || !state.allNames.includes(state.crossRefPreset)) {
      state.crossRefPreset =
        (state.loadedPresetName && state.allNames.includes(state.loadedPresetName) ? state.loadedPresetName : '') ||
        pool[0] ||
        state.allNames[0] ||
        '';
    }
    if (state.crossCompareTargets.size === 0 && pool.length > 1) {
      pool.forEach((n) => {
        if (n !== state.crossRefPreset) state.crossCompareTargets.add(n);
      });
    }
    const allOpts = state.allNames || [];
    if (!state.migrateOldPreset || !allOpts.includes(state.migrateOldPreset)) {
      state.migrateOldPreset =
        (state.loadedPresetName && allOpts.includes(state.loadedPresetName) ? state.loadedPresetName : '') ||
        allOpts[0] ||
        '';
    }
    if (!state.migrateNewPreset || !allOpts.includes(state.migrateNewPreset) || state.migrateNewPreset === state.migrateOldPreset) {
      state.migrateNewPreset = allOpts.find((n) => n !== state.migrateOldPreset) || '';
    }
  }

  function normalizeTextForCompare(text) {
    return String(text || '').replace(/\r\n/g, '\n').trim();
  }

  function computeTextSimilarity(a, b) {
    const s1 = normalizeTextForCompare(a).replace(/\s+/g, '');
    const s2 = normalizeTextForCompare(b).replace(/\s+/g, '');
    if (!s1 && !s2) return 1;
    if (!s1 || !s2) return 0;
    if (s1 === s2) return 1;
    if (s1.length < 2 || s2.length < 2) return s1 === s2 ? 1 : 0;
    const map = new Map();
    for (let i = 0; i < s1.length - 1; i++) {
      const bg = s1.slice(i, i + 2);
      map.set(bg, (map.get(bg) || 0) + 1);
    }
    let hits = 0;
    for (let i = 0; i < s2.length - 1; i++) {
      const bg = s2.slice(i, i + 2);
      const cnt = map.get(bg) || 0;
      if (cnt > 0) {
        map.set(bg, cnt - 1);
        hits++;
      }
    }
    return (2 * hits) / (s1.length - 1 + (s2.length - 1));
  }

  async function runCrossCompare() {
    const refPreset = state.crossRefPreset;
    const targets = Array.from(state.crossCompareTargets).filter(
      (n) => n !== refPreset && state.allNames.includes(n)
    );
    if (!refPreset) {
      notify('请先选择一个参考预设', 'warning');
      return;
    }
    if (targets.length === 0) {
      notify('请至少勾选一个要对比的目标预设', 'warning');
      return;
    }

    state.crossCompareLoading = true;
    state.crossCompareProgress = `正在读取参考预设「${refPreset}」...`;
    renderModalContent(true);

    try {
      const refPrompts = await PR.getPrompts(refPreset);
      const targetSnapshots = {};
      const diffs = [];
      const missingInTargets = [];
      const extraInTargets = [];
      const sameItems = [];

      for (let i = 0; i < targets.length; i++) {
        const tPreset = targets[i];
        state.crossCompareProgress = `正在对比 (${i + 1}/${targets.length})：${tPreset}`;
        renderModalContent(true);
        const tPrompts = await PR.getPrompts(tPreset);
        targetSnapshots[tPreset] = tPrompts;

        const matchedTargetIds = new Set();
        const refMatchedIds = new Set();

        for (const rP of refPrompts) {
          const rId = getPromptId(rP);
          const rName = (rP.name || '').trim();
          const rContent = normalizeTextForCompare(rP.content);
          let matchedT = null;
          let matchReason = '同 ID / 同名不同内容';
          let sim = 0;

          // 1. 优先按同 ID 匹配（尤其对系统/占位条目精准对齐）
          if (rId) {
            matchedT = tPrompts.find((tP) => !matchedTargetIds.has(getPromptId(tP)) && getPromptId(tP) === rId);
          }
          // 2. 其次按同名匹配
          if (!matchedT && rName) {
            matchedT = tPrompts.find((tP) => !matchedTargetIds.has(getPromptId(tP)) && (tP.name || '').trim() === rName);
            if (matchedT) matchReason = '同名不同内容';
          }
          // 3. 非占位条按高相似度 (>=0.62) 匹配
          if (!matchedT && !isPlaceholderPrompt(rP) && rContent.length >= 6) {
            let bestScore = 0;
            let bestEntry = null;
            for (const tP of tPrompts) {
              if (matchedTargetIds.has(getPromptId(tP)) || isPlaceholderPrompt(tP)) continue;
              const score = computeTextSimilarity(rContent, tP.content);
              if (score > bestScore) {
                bestScore = score;
                bestEntry = tP;
              }
            }
            if (bestEntry && bestScore >= 0.62) {
              matchedT = bestEntry;
              sim = bestScore;
              matchReason = `内容相似 ${Math.round(sim * 100)}%`;
            }
          }

          if (matchedT) {
            const tId = getPromptId(matchedT);
            matchedTargetIds.add(tId);
            refMatchedIds.add(rId);
            const tContent = normalizeTextForCompare(matchedT.content);
            if (rContent === tContent) {
              sameItems.push({ refPreset, targetPreset: tPreset, refEntry: rP, targetEntry: matchedT });
            } else {
              diffs.push({
                key: `${refPreset}::${rId}::${tPreset}::${tId}`,
                refPreset,
                targetPreset: tPreset,
                refEntry: rP,
                targetEntry: matchedT,
                reason: matchReason,
                sim: sim || computeTextSimilarity(rContent, tContent),
              });
            }
          }
        }

        // 目标预设缺少的条目（仅参考/旧版独有）
        for (const rP of refPrompts) {
          const rId = getPromptId(rP);
          if (!refMatchedIds.has(rId)) {
            missingInTargets.push({ key: `${refPreset}::${rId}::${tPreset}`, refPreset, targetPreset: tPreset, entry: rP });
          }
        }

        // 目标预设多出来的条目（仅目标/新版新增）
        for (const tP of tPrompts) {
          const tId = getPromptId(tP);
          if (!matchedTargetIds.has(tId)) {
            extraInTargets.push({ key: `${tPreset}::${tId}::${refPreset}`, refPreset, targetPreset: tPreset, entry: tP });
          }
        }
      }

      await preloadBaiBaiGroupsForPresets([refPreset, ...targets]);
      state.crossCompareGroupCollapsed = { diff: true, extra: true, missing: true };
      state.crossCompareSameCollapsed = true;
      state.crossCompareSelectedDiffKeys.clear();
      state.crossCompareSelectedMissingKeys.clear();
      state.crossComparePreviewKeys.clear();
      state.crossExpandedDiffKeys.clear();
      state.crossMergeKey = null;
      state.crossCompareResult = {
        refPreset,
        refPrompts,
        targetSnapshots,
        targets,
        diffs,
        missingInTargets,
        extraInTargets,
        sameItems,
      };
      notify(`对比完成：新增 ${extraInTargets.length} 条，删掉 ${missingInTargets.length} 条，修改 ${diffs.length} 条，未变 ${sameItems.length} 条`, 'success');
    } catch (err) {
      notify(`对比失败：${err.message}`, 'error');
    } finally {
      state.crossCompareLoading = false;
      state.crossCompareProgress = '';
      renderModalContent(true);
    }
  }

  async function syncComparedDiff(diffKey, dir) {
    const res = state.crossCompareResult;
    if (!res) return;
    const item = res.diffs.find((d) => d.key === diffKey);
    if (!item) return;

    const srcEntry = dir === 'ref-to-target' ? item.refEntry : item.targetEntry;
    const dstPreset = dir === 'ref-to-target' ? item.targetPreset : item.refPreset;
    const dstId = getPromptId(dir === 'ref-to-target' ? item.targetEntry : item.refEntry);
    const label = dir === 'ref-to-target' ? `参考 → ${item.targetPreset}` : `${item.targetPreset} → 参考`;

    if (!WIN.confirm(`确定执行正文覆盖同步（${label}）吗？只替换该条目正文，不会动模型采样参数。`)) return;

    try {
      await PR.updatePrompts(dstPreset, (list) =>
        list.map((p) => (getPromptId(p) === dstId ? { ...p, content: srcEntry.content || '' } : p))
      );
      if (dir === 'ref-to-target') item.targetEntry.content = srcEntry.content || '';
      else item.refEntry.content = srcEntry.content || '';
      res.diffs = res.diffs.filter((d) => d.key !== diffKey);
      res.sameItems.push({
        refPreset: item.refPreset,
        targetPreset: item.targetPreset,
        refEntry: item.refEntry,
        targetEntry: item.targetEntry,
      });
      notify(`已覆盖同步：${label}`, 'success');
      renderModalContent(true);
    } catch (err) {
      notify(`同步失败：${err.message}`, 'error');
    }
  }

  function getSourceBaiBaiGroupName(srcPreset, entry) {
    const cached = state.baibaiGroupsCache[srcPreset];
    if (!cached || !Array.isArray(cached.groups)) return '';
    const pid = getPromptId(entry);
    const gid = cached.prompts?.[pid]?.groupId;
    if (!gid) return '';
    const grp = cached.groups.find((g) => g.id === gid);
    return grp ? grp.name : '';
  }

  function resolveCrossMissingGroupSpec(srcPreset, dstPreset, entry) {
    const choice = state.crossMissingBaiBaiChoice;
    if (choice === '__auto__') {
      const refGroupName = getSourceBaiBaiGroupName(srcPreset, entry);
      if (!refGroupName) return { mode: 'none' };
      const dstCache = state.baibaiGroupsCache[dstPreset];
      const match = dstCache?.groups?.find((g) => g.name.trim() === refGroupName.trim());
      if (match) return { mode: 'existing', groupId: match.id, groupName: match.name, createIfMissing: true };
      return { mode: 'new', groupName: refGroupName, createIfMissing: true };
    }
    return resolveBaiBaiChoiceToSpec(choice, state.crossMissingBaiBaiNewName, dstPreset);
  }

  // 单条按相对顺序补齐（missing: 参考→目标；extra: 目标→参考），支持直接归入柏宝箱分组文件夹
  async function copyMissingComparedPrompt(listType, idx) {
    const res = state.crossCompareResult;
    if (!res) return;
    const arr = listType === 'missing' ? res.missingInTargets : res.extraInTargets;
    const item = arr[idx];
    if (!item) return;

    if (state.crossMissingBaiBaiChoice === 'new' && !state.crossMissingBaiBaiNewName.trim()) {
      notify('请先填写要新建的柏宝箱分组文件夹名称', 'warning');
      return;
    }

    const srcPreset = listType === 'missing' ? item.refPreset : item.targetPreset;
    const dstPreset = listType === 'missing' ? item.targetPreset : item.refPreset;
    const refOrderList =
      listType === 'missing' ? res.refPrompts : res.targetSnapshots[item.targetPreset] || [];

    await preloadBaiBaiGroupsForPresets([srcPreset, dstPreset]);
    const grpSpec = resolveCrossMissingGroupSpec(srcPreset, dstPreset, item.entry);
    const grpMemberIds = getGroupMemberIdSet(dstPreset, grpSpec);

    let placedInfo = null;
    try {
      await PR.updatePrompts(
        dstPreset,
        (list) => {
          placedInfo = insertPromptByRelativeOrder(list, refOrderList, item.entry, true, grpMemberIds);
          return placedInfo.list;
        },
        { deferRefresh: grpSpec.mode !== 'none' }
      );
      let groupedName = '';
      if (placedInfo?.insertedId && grpSpec.mode !== 'none') {
        groupedName = (await assignPromptsToBaiBaiGroup(dstPreset, [placedInfo.insertedId], grpSpec)) || '';
      }
      arr.splice(idx, 1);
      const posTip = groupedName
        ? `（已放入柏宝箱分组「${groupedName}」）`
        : placedInfo?.placed === 'after_prev'
        ? `（已插在「${placedInfo.anchorName}」下方）`
        : placedInfo?.placed === 'before_next'
        ? `（已插在「${placedInfo.anchorName}」上方）`
        : placedInfo?.placed === 'skipped_protected'
        ? '（系统占位条已存在，已跳过）'
        : '（未找到相邻锚点，已放末尾）';
      notify(`已补齐到「${dstPreset}」${posTip}`, 'success');
      renderModalContent(true);
    } catch (err) {
      notify(`补齐失败：${err.message}`, 'error');
    }
  }

  async function copyAllMissingToTargets() {
    const res = state.crossCompareResult;
    if (!res || res.missingInTargets.length === 0) return;
    if (state.crossMissingBaiBaiChoice === 'new' && !state.crossMissingBaiBaiNewName.trim()) {
      notify('请先填写要新建的柏宝箱分组文件夹名称', 'warning');
      return;
    }
    if (!WIN.confirm(`确定一键补齐全部 ${res.missingInTargets.length} 条缺少条目吗？`)) return;

    const byPreset = new Map();
    res.missingInTargets.forEach((m) => {
      if (!byPreset.has(m.targetPreset)) byPreset.set(m.targetPreset, []);
      byPreset.get(m.targetPreset).push(m.entry);
    });

    await preloadBaiBaiGroupsForPresets([res.refPreset, ...Array.from(byPreset.keys())]);

    let okPresets = 0;
    let groupedTotal = 0;
    for (const [dstPreset, entriesToAdd] of byPreset.entries()) {
      try {
        const groupAssignBuckets = new Map(); // groupKey -> { spec, ids: [] }
        await PR.updatePrompts(
          dstPreset,
          (list) => {
            let cur = list.slice();
            for (const entry of entriesToAdd) {
              const grpSpec = resolveCrossMissingGroupSpec(res.refPreset, dstPreset, entry);
              const grpMemberIds = getGroupMemberIdSet(dstPreset, grpSpec);
              const placed = insertPromptByRelativeOrder(cur, res.refPrompts, entry, true, grpMemberIds);
              cur = placed.list;
              if (placed.insertedId && grpSpec.mode !== 'none') {
                const gKey = grpSpec.groupId || `name:${grpSpec.groupName}`;
                if (!groupAssignBuckets.has(gKey)) groupAssignBuckets.set(gKey, { spec: grpSpec, ids: [] });
                groupAssignBuckets.get(gKey).ids.push(placed.insertedId);
                grpMemberIds.add(placed.insertedId);
              }
            }
            return cur;
          },
          { deferRefresh: true }
        );
        for (const bucket of groupAssignBuckets.values()) {
          const gName = await assignPromptsToBaiBaiGroup(dstPreset, bucket.ids, bucket.spec);
          if (gName) groupedTotal += bucket.ids.length;
        }
        okPresets++;
      } catch (err) {
        console.error(`[NNPR] 补齐 ${dstPreset} 失败:`, err);
      }
    }
    res.missingInTargets = [];
    notify(
      groupedTotal > 0
        ? `已一键补齐到 ${okPresets} 个预设（其中 ${groupedTotal} 条已放入柏宝箱分组）`
        : `已按相对顺序一键补齐到 ${okPresets} 个预设`,
      'success'
    );
    renderModalContent(true);
  }


  // ===== v2.1.0: 跨预设对比体检升级（对调、红绿 Diff 弹窗、仅勾选批量缝合/覆盖）=====
  function getCompareMetaChangeHint(refEntry, targetEntry) {
    const hints = [];
    const rRole = getPromptRole(refEntry);
    const tRole = getPromptRole(targetEntry);
    if (rRole !== tRole) hints.push(`角色：${rRole} → ${tRole}`);
    const rPos = getPosBadgeText(refEntry);
    const tPos = getPosBadgeText(targetEntry);
    if (rPos !== tPos) hints.push(`位置/深度：${rPos} → ${tPos}`);
    return hints;
  }

  async function swapCrossCompareRefAndTarget() {
    const targets = Array.from(state.crossCompareTargets).filter((n) => n !== state.crossRefPreset && state.allNames.includes(n));
    if (!state.crossRefPreset || targets.length === 0) {
      notify('请先选择参考预设并至少勾选 1 个目标预设后再对调', 'warning');
      return;
    }
    const oldRef = state.crossRefPreset;
    const newRef = targets[0];
    state.crossRefPreset = newRef;
    state.crossCompareTargets.delete(newRef);
    state.crossCompareTargets.add(oldRef);
    const hadResult = Boolean(state.crossCompareResult);
    state.crossCompareResult = null;
    if (hadResult) {
      await runCrossCompare();
    } else {
      notify(`已对调参考与目标：当前参考为「${newRef}」`, 'info');
      renderModalContent(true);
    }
  }

  function openCrossCompareDiffModal(diffKey) {
    const res = state.crossCompareResult;
    if (!res) return;
    const d = res.diffs.find((x) => x.key === diffKey);
    if (!d) return;
    const metaHints = getCompareMetaChangeHint(d.refEntry, d.targetEntry);
    const extraHintHtml = metaHints.length
      ? `<div style="margin:6px 0;padding:6px 9px;border-radius:8px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.32);font-size:12px;">⚠️ 元数据变化：${escapeHtml(metaHints.join(' · '))}</div>`
      : '';
    openDiffSubdialog(
      d.refEntry.name || getPromptId(d.refEntry),
      d.refEntry.content || '',
      d.targetEntry.content || '',
      `参考「${d.refPreset}」`,
      `目标「${d.targetPreset}」`,
      extraHintHtml
    );
  }

  async function batchStitchSelectedMissing() {
    const res = state.crossCompareResult;
    if (!res) return;
    const selectedItems = res.missingInTargets.filter((m) => state.crossCompareSelectedMissingKeys.has(m.key));
    if (selectedItems.length === 0) {
      notify('请先勾选至少 1 条要补充的条目', 'warning');
      return;
    }
    if (state.crossMissingBaiBaiChoice === 'new' && !state.crossMissingBaiBaiNewName.trim()) {
      notify('请先填写要新建的柏宝箱分组文件夹名称', 'warning');
      return;
    }
    if (!WIN.confirm(`确定只将已勾选的 ${selectedItems.length} 条补充插进目标预设吗？（未勾选条目不会改动，绝不动采样参数）`)) return;

    const byPreset = new Map();
    selectedItems.forEach((m) => {
      if (!byPreset.has(m.targetPreset)) byPreset.set(m.targetPreset, []);
      byPreset.get(m.targetPreset).push(m);
    });

    await preloadBaiBaiGroupsForPresets([res.refPreset, ...Array.from(byPreset.keys())]);

    let okCount = 0;
    let groupedTotal = 0;
    const doneKeys = new Set();

    for (const [dstPreset, itemsToAdd] of byPreset.entries()) {
      try {
        const groupAssignBuckets = new Map();
        const insertedIdsForDst = [];
        await PR.updatePrompts(
          dstPreset,
          (list) => {
            let cur = list.slice();
            for (const m of itemsToAdd) {
              const grpSpec = resolveCrossMissingGroupSpec(res.refPreset, dstPreset, m.entry);
              const grpMemberIds = getGroupMemberIdSet(dstPreset, grpSpec);
              const placed = insertPromptByRelativeOrder(cur, res.refPrompts, m.entry, true, grpMemberIds);
              cur = placed.list;
              if (placed.insertedId) insertedIdsForDst.push(placed.insertedId);
              if (placed.insertedId && grpSpec.mode !== 'none') {
                const gKey = grpSpec.groupId || `name:${grpSpec.groupName}`;
                if (!groupAssignBuckets.has(gKey)) groupAssignBuckets.set(gKey, { spec: grpSpec, ids: [] });
                groupAssignBuckets.get(gKey).ids.push(placed.insertedId);
                grpMemberIds.add(placed.insertedId);
              }
              doneKeys.add(m.key);
              okCount++;
            }
            return cur;
          },
          { deferRefresh: true }
        );
        for (const bucket of groupAssignBuckets.values()) {
          const gName = await assignPromptsToBaiBaiGroup(dstPreset, bucket.ids, bucket.spec);
          if (gName) groupedTotal += bucket.ids.length;
        }
        if (
          state.crossMissingInsertPos !== 'default' &&
          state.crossMissingInsertAnchorId &&
          insertedIdsForDst.length > 0
        ) {
          await reorderPromptsInPreset(dstPreset, {
            ids: insertedIdsForDst,
            position: state.crossMissingInsertPos,
            targetId: state.crossMissingInsertAnchorId,
            label: '跨预设批量写入定位',
          });
        }
      } catch (err) {
        console.error(`[NNPR] 批量补充 ${dstPreset} 失败:`, err);
        notify(`补充到「${dstPreset}」失败：${err.message}`, 'error');
      }
    }

    res.missingInTargets = res.missingInTargets.filter((m) => !doneKeys.has(m.key));
    doneKeys.forEach((k) => state.crossCompareSelectedMissingKeys.delete(k));
    if (okCount > 0) {
      notify(
        groupedTotal > 0
          ? `已批量补充已勾选的 ${okCount} 条（其中 ${groupedTotal} 条已放入柏宝箱分组，未动采样参数）`
          : `已按相对顺序批量补充已勾选的 ${okCount} 条（未动采样参数）`,
        'success'
      );
    }
    renderModalContent(true);
  }

  async function batchOverwriteSelectedDiffs() {
    const res = state.crossCompareResult;
    if (!res) return;
    const selectedItems = res.diffs.filter((d) => state.crossCompareSelectedDiffKeys.has(d.key));
    if (selectedItems.length === 0) {
      notify('请先勾选至少 1 条要覆盖的修改条目', 'warning');
      return;
    }
    if (!WIN.confirm(`确定用参考预设正文覆盖目标预设对应的 ${selectedItems.length} 条条目吗？
系统会自动在历史记录保留覆盖前备份，且绝不动温度/Top P 等采样参数。`)) return;

    const byPreset = new Map();
    selectedItems.forEach((d) => {
      if (!byPreset.has(d.targetPreset)) byPreset.set(d.targetPreset, []);
      byPreset.get(d.targetPreset).push(d);
    });

    let okCount = 0;
    const doneKeys = new Set();

    for (const [dstPreset, itemsToOverwrite] of byPreset.entries()) {
      try {
        const mapByTargetId = new Map(itemsToOverwrite.map((d) => [getPromptId(d.targetEntry), d]));
        const historyItems = [];
        await PR.updatePrompts(dstPreset, (list) =>
          list.map((p) => {
            const pid = getPromptId(p);
            const d = mapByTargetId.get(pid);
            if (!d) return p;
            const beforePos = getPromptPositionInfo(p);
            const nextContent = d.refEntry.content || '';
            historyItems.push({
              action: 'overwritten',
              promptId: pid,
              name: p.name || pid,
              beforeName: p.name || '',
              beforeContent: p.content || '',
              beforeRole: getPromptRole(p),
              beforePos,
              beforeEnabled: Boolean(p.enabled),
              afterContent: nextContent,
              role: getPromptRole(p),
              posType: beforePos.type,
              depth: beforePos.depth,
              order: beforePos.order,
              enabled: Boolean(p.enabled),
            });
            d.targetEntry.content = nextContent;
            doneKeys.add(d.key);
            okCount++;
            return { ...p, content: nextContent };
          })
        );
        if (historyItems.length > 0) {
          pushAiHistoryRecord({
            targetPreset: dstPreset,
            refPreset: res.refPreset,
            mode: 'cross-compare-overwrite',
            writeMode: 'overwrite',
            folderName: '',
            instruction: `跨预设对比批量覆盖 ${historyItems.length} 条（来源：${res.refPreset}）`,
            items: historyItems,
          });
        }
      } catch (err) {
        console.error(`[NNPR] 批量覆盖 ${dstPreset} 失败:`, err);
        notify(`覆盖「${dstPreset}」失败：${err.message}`, 'error');
      }
    }

    const moved = res.diffs.filter((d) => doneKeys.has(d.key));
    res.diffs = res.diffs.filter((d) => !doneKeys.has(d.key));
    moved.forEach((item) => {
      res.sameItems.push({
        refPreset: item.refPreset,
        targetPreset: item.targetPreset,
        refEntry: item.refEntry,
        targetEntry: item.targetEntry,
      });
    });
    doneKeys.forEach((k) => state.crossCompareSelectedDiffKeys.delete(k));
    if (okCount > 0) {
      notify(`已覆盖 ${okCount} 条并自动保存历史备份（绝未动采样参数）`, 'success');
    }
    renderModalContent(true);
  }

  // ===== v2.1.0: 旧版预设 → 新版预设 升级迁移引擎 =====
  function normalizeNameForMigrate(name) {
    return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase();
  }

  function buildOldToNewPromptMap(oldList, newList) {
    const oldToNewId = new Map();
    const newToOldId = new Map();
    const oldById = new Map();
    const newById = new Map();
    const matchedOldIds = new Set();
    const matchedNewIds = new Set();

    (oldList || []).forEach((p) => {
      const id = getPromptId(p);
      if (id) oldById.set(id, p);
    });
    (newList || []).forEach((p) => {
      const id = getPromptId(p);
      if (id) newById.set(id, p);
    });

    // 第 1 轮：按 identifier / id 精确匹配
    for (const oldP of oldList || []) {
      const oId = getPromptId(oldP);
      if (!oId || matchedOldIds.has(oId)) continue;
      if (newById.has(oId) && !matchedNewIds.has(oId)) {
        oldToNewId.set(oId, oId);
        newToOldId.set(oId, oId);
        matchedOldIds.add(oId);
        matchedNewIds.add(oId);
      }
    }

    // 第 2 轮：按归一化名称匹配
    const newByNormName = new Map();
    for (const newP of newList || []) {
      const nId = getPromptId(newP);
      if (!nId || matchedNewIds.has(nId)) continue;
      const norm = normalizeNameForMigrate(newP.name);
      if (!norm) continue;
      if (!newByNormName.has(norm)) newByNormName.set(norm, []);
      newByNormName.get(norm).push(nId);
    }

    for (const oldP of oldList || []) {
      const oId = getPromptId(oldP);
      if (!oId || matchedOldIds.has(oId)) continue;
      const norm = normalizeNameForMigrate(oldP.name);
      if (!norm) continue;
      const bucket = newByNormName.get(norm);
      if (bucket && bucket.length > 0) {
        const nId = bucket.shift();
        oldToNewId.set(oId, nId);
        newToOldId.set(nId, oId);
        matchedOldIds.add(oId);
        matchedNewIds.add(nId);
      }
    }

    const unmatchedOld = (oldList || []).filter((p) => !matchedOldIds.has(getPromptId(p)));
    const newOnly = (newList || []).filter((p) => !matchedNewIds.has(getPromptId(p)));

    return { oldToNewId, newToOldId, oldById, newById, matchedOldIds, matchedNewIds, unmatchedOld, newOnly };
  }

  async function executePresetUpgradeMigration() {
    if (state.migrateBusy) return;
    const oldPreset = state.migrateOldPreset;
    const newPreset = state.migrateNewPreset;
    if (!oldPreset || !newPreset) {
      notify('请先选择旧版预设（来源）和新版预设（目标）', 'warning');
      return;
    }
    if (oldPreset === newPreset) {
      notify('旧版预设与新版预设不能是同一个预设', 'warning');
      return;
    }
    if (!state.migrateOptSwitches && !state.migrateOptSubPresets && !state.migrateOptLocked) {
      notify('请至少勾选一项要迁移的内容', 'warning');
      return;
    }

    state.migrateBusy = true;
    renderModalContent(true);
    try {
      const oldList = await PR.getPrompts(oldPreset);
      const newList = await PR.getPrompts(newPreset);
      const oldData = getPresetStoreData(oldPreset);
      const targetData = getPresetStoreData(newPreset);

      // 迁移前完整快照新版预设状态，支持一键无损反悔
      const undoSnapshot = {
        oldPreset,
        newPreset,
        time: Date.now(),
        enabledMap: Object.fromEntries(newList.map((p) => [getPromptId(p), Boolean(p.enabled)])),
        subPresets: JSON.parse(JSON.stringify(targetData.subPresets || [])),
        lockedIds: Array.from(targetData.lockedIds || []),
      };

      const mapped = buildOldToNewPromptMap(oldList, newList);
      const missingMap = new Map(); // oldId -> { id, name, reasons: Set }
      const recordMissing = (oldId, reason) => {
        const op = mapped.oldById.get(oldId);
        const key = String(oldId || reason);
        if (!missingMap.has(key)) {
          missingMap.set(key, {
            id: oldId,
            name: op ? (op.name || oldId) : oldId,
            reasons: new Set(),
          });
        }
        missingMap.get(key).reasons.add(reason);
      };

      // 记录旧版已开启但新版已删掉的条目
      for (const oldP of mapped.unmatchedOld) {
        if (oldP && oldP.enabled) {
          recordMissing(getPromptId(oldP), '旧版已开启');
        }
      }

      // 规则 1 & 3：同步当前条目开关状态（新版新增条目 100% 保持原样不动）
      let switchChangedCount = 0;
      if (state.migrateOptSwitches) {
        let finalList = [];
        await PR.updatePrompts(newPreset, (list) => {
          const nextList = list.map((p) => {
            const nId = getPromptId(p);
            const oId = mapped.newToOldId.get(nId);
            if (!oId) return p; // 新版新增条目：100% 保持原样不动
            if (isProtectedPrompt(p)) return p;
            const oldP = mapped.oldById.get(oId);
            if (!oldP) return p;
            const nextEnabled = Boolean(oldP.enabled);
            if (Boolean(p.enabled) !== nextEnabled) {
              switchChangedCount++;
              return { ...p, enabled: nextEnabled };
            }
            return p;
          });
          finalList = nextList;
          return nextList;
        });
        syncFolderMutedAfterBulkChange(targetData, finalList);
      }

      // 迁移旧版「子预设方案（subPresets）」
      let migratedSubCount = 0;
      if (state.migrateOptSubPresets && Array.isArray(oldData.subPresets) && oldData.subPresets.length > 0) {
        const existingNames = new Set((targetData.subPresets || []).map((s) => String(s.name || '').trim()));
        for (const oldSub of oldData.subPresets) {
          const oldRules = oldSub.rules && typeof oldSub.rules === 'object' ? oldSub.rules : {};
          const newRules = {};

          // 遍历新版所有条目：两边都有按旧版规则迁移，新版新增条目强制记为 'keep' 防误关
          for (const newP of newList) {
            const nId = getPromptId(newP);
            if (!nId) continue;
            const oId = mapped.newToOldId.get(nId);
            if (!oId) {
              newRules[nId] = 'keep';
            } else if (Object.prototype.hasOwnProperty.call(oldRules, oId)) {
              newRules[nId] = oldRules[oId];
            }
          }

          // 检查旧版子方案引用但新版已删掉的条目（自动跳过，记入缺失清单）
          for (const [oId, ruleVal] of Object.entries(oldRules)) {
            if (!mapped.oldToNewId.has(oId) && (ruleVal === 'on' || ruleVal === 'off')) {
              recordMissing(oId, `子方案「${oldSub.name}」(${ruleVal === 'on' ? '开' : '关'})`);
            }
          }

          let finalName = String(oldSub.name || '未命名方案').trim();
          if (existingNames.has(finalName)) {
            let candidate = `${finalName}（迁移）`;
            let seq = 2;
            while (existingNames.has(candidate)) {
              candidate = `${finalName}（迁移 ${seq++}）`;
            }
            finalName = candidate;
          }
          existingNames.add(finalName);
          targetData.subPresets.push({
            id: `sub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
            name: finalName,
            rules: newRules,
          });
          migratedSubCount++;
        }
      }

      // 迁移旧版「🔒 常驻锁定（lockedIds）」
      let migratedLockCount = 0;
      if (state.migrateOptLocked && Array.isArray(oldData.lockedIds) && oldData.lockedIds.length > 0) {
        const lockSet = new Set(targetData.lockedIds || []);
        for (const oId of oldData.lockedIds) {
          const nId = mapped.oldToNewId.get(String(oId));
          if (nId) {
            if (!lockSet.has(nId)) {
              lockSet.add(nId);
              migratedLockCount++;
            }
          } else {
            recordMissing(String(oId), '🔒 常驻锁定');
          }
        }
        targetData.lockedIds = Array.from(lockSet);
      }

      saveStore();
      const missingItems = Array.from(missingMap.values()).map((it) => ({
        id: it.id,
        name: it.name,
        reasons: Array.from(it.reasons),
      }));

      state.lastMigrationUndo = undoSnapshot;
      state.migrateReport = {
        oldPreset,
        newPreset,
        matchedCount: mapped.oldToNewId.size,
        switchChangedCount,
        migratedSubCount,
        migratedLockCount,
        newOnlyCount: mapped.newOnly.length,
        missingItems,
      };
      state.migrateMissingCollapsed = missingItems.length > 10;

      if (state.currentPreset === newPreset) {
        await refreshCurrentPreset(true);
      }
      notify(
        `迁移完成：匹配 ${mapped.oldToNewId.size} 条（改开关 ${switchChangedCount} · 迁子方案 ${migratedSubCount} · 迁锁定 ${migratedLockCount}），新版新增 ${mapped.newOnly.length} 条原样保留`,
        missingItems.length > 0 ? 'warning' : 'success'
      );
    } catch (err) {
      notify(`升级迁移失败：${err.message}`, 'error');
    } finally {
      state.migrateBusy = false;
      renderModalContent(true);
    }
  }

  async function undoLastPresetMigration() {
    const undo = state.lastMigrationUndo;
    if (!undo) {
      notify('当前没有可撤销的迁移记录', 'info');
      return;
    }
    if (!WIN.confirm(`确定撤销上次对「${undo.newPreset}」的升级迁移，无损退回升级前的开关状态、子方案与锁定吗？`)) return;
    state.migrateBusy = true;
    renderModalContent(true);
    try {
      const targetData = getPresetStoreData(undo.newPreset);
      let finalList = [];
      await PR.updatePrompts(undo.newPreset, (list) => {
        const nextList = list.map((p) => {
          const pid = getPromptId(p);
          if (!Object.prototype.hasOwnProperty.call(undo.enabledMap, pid)) return p;
          return { ...p, enabled: Boolean(undo.enabledMap[pid]) };
        });
        finalList = nextList;
        return nextList;
      });
      targetData.subPresets = JSON.parse(JSON.stringify(undo.subPresets || []));
      targetData.lockedIds = Array.from(undo.lockedIds || []);
      syncFolderMutedAfterBulkChange(targetData, finalList);
      saveStore();
      state.lastMigrationUndo = null;
      state.migrateReport = null;
      if (state.currentPreset === undo.newPreset) {
        await refreshCurrentPreset(true);
      }
      notify(`已无损撤销对「${undo.newPreset}」的迁移`, 'success');
    } catch (err) {
      notify(`撤销迁移失败：${err.message}`, 'error');
    } finally {
      state.migrateBusy = false;
      renderModalContent(true);
    }
  }

  // ===== 跨预设正则缝合对比引擎 =====
  function getRegexMatchKey(rx) {
    const name = getRegexName(rx).trim().toLowerCase();
    if (name && name !== '未命名正则') return `name:${name}`;
    return `find:${getRegexFind(rx)}`;
  }

  function isRegexStructEqual(a, b) {
    if (getRegexFind(a) !== getRegexFind(b)) return false;
    if (getRegexReplace(a) !== getRegexReplace(b)) return false;
    if (isRegexEnabled(a) !== isRegexEnabled(b)) return false;
    const sa = getRegexSource(a);
    const sb = getRegexSource(b);
    if (
      sa.user_input !== sb.user_input ||
      sa.ai_output !== sb.ai_output ||
      sa.slash_command !== sb.slash_command ||
      sa.world_info !== sb.world_info
    ) return false;
    const da = getRegexDestination(a);
    const db = getRegexDestination(b);
    if (da.display !== db.display || da.prompt !== db.prompt) return false;
    return true;
  }

  async function runCrossRegexCompare() {
    if (!RX.isSupported()) {
      notify('当前酒馆助手版本不支持预设正则接口', 'warning');
      return;
    }
    const refPreset = state.crossRefPreset;
    const targets = Array.from(state.crossCompareTargets).filter((p) => p !== refPreset);
    if (!refPreset || targets.length === 0) {
      notify('请先选好参考预设并勾选至少 1 个对比预设', 'warning');
      return;
    }
    state.crossRegexLoading = true;
    state.crossRegexProgress = '正在读取参考预设正则...';
    state.crossRegexResult = null;
    state.crossRegexExpandedDiffKeys.clear();
    renderModalContent(true);

    try {
      const refRegexes = await RX.getRegexes(refPreset);
      const diffs = [];
      const missingInTargets = [];
      const extraInTargets = [];
      const sameItems = [];

      for (let i = 0; i < targets.length; i++) {
        const tPreset = targets[i];
        state.crossRegexProgress = `正则对比中 (${i + 1}/${targets.length})：${tPreset}`;
        renderModalContent(true);

        const tRegexes = await RX.getRegexes(tPreset);
        const matchedTargetIdx = new Set();
        const matchedRefIdx = new Set();

        for (let rIdx = 0; rIdx < refRegexes.length; rIdx++) {
          const rRx = refRegexes[rIdx];
          const rKey = getRegexMatchKey(rRx);
          let foundIdx = tRegexes.findIndex((tRx, idx) => !matchedTargetIdx.has(idx) && getRegexMatchKey(tRx) === rKey);
          if (foundIdx < 0 && getRegexFind(rRx)) {
            foundIdx = tRegexes.findIndex(
              (tRx, idx) => !matchedTargetIdx.has(idx) && getRegexFind(tRx) === getRegexFind(rRx)
            );
          }
          if (foundIdx >= 0) {
            matchedRefIdx.add(rIdx);
            matchedTargetIdx.add(foundIdx);
            const tRx = tRegexes[foundIdx];
            if (isRegexStructEqual(rRx, tRx)) {
              sameItems.push({ refPreset, targetPreset: tPreset, refRx: rRx, targetRx: tRx });
            } else {
              const reasons = [];
              if (getRegexFind(rRx) !== getRegexFind(tRx)) reasons.push('查找式不同');
              if (getRegexReplace(rRx) !== getRegexReplace(tRx)) reasons.push('替换式不同');
              if (isRegexEnabled(rRx) !== isRegexEnabled(tRx)) reasons.push('开关不同');
              if (reasons.length === 0) reasons.push('作用范围不同');
              diffs.push({
                key: `${tPreset}::${getRegexId(rRx)}::${getRegexId(tRx)}`,
                refPreset,
                targetPreset: tPreset,
                refRx: rRx,
                targetRx: tRx,
                reason: reasons.join(' / '),
              });
            }
          }
        }

        refRegexes.forEach((rRx, rIdx) => {
          if (!matchedRefIdx.has(rIdx)) {
            missingInTargets.push({ refPreset, targetPreset: tPreset, rx: rRx });
          }
        });
        tRegexes.forEach((tRx, tIdx) => {
          if (!matchedTargetIdx.has(tIdx)) {
            extraInTargets.push({ refPreset, targetPreset: tPreset, rx: tRx });
          }
        });
      }

      state.crossRegexResult = {
        refPreset,
        targets,
        diffs,
        missingInTargets,
        extraInTargets,
        sameItems,
      };
      notify(
        `正则对比完成：不同 ${diffs.length} 条，缺少 ${missingInTargets.length} 条，多出 ${extraInTargets.length} 条`,
        'success'
      );
    } catch (err) {
      notify(`正则对比失败：${err.message}`, 'error');
    } finally {
      state.crossRegexLoading = false;
      state.crossRegexProgress = '';
      renderModalContent(true);
    }
  }

  async function syncComparedRegexDiff(diffKey, dir) {
    const res = state.crossRegexResult;
    if (!res) return;
    const item = res.diffs.find((d) => d.key === diffKey);
    if (!item) return;

    const srcRx = dir === 'ref-to-target' ? item.refRx : item.targetRx;
    const dstPreset = dir === 'ref-to-target' ? item.targetPreset : item.refPreset;
    const dstId = getRegexId(dir === 'ref-to-target' ? item.targetRx : item.refRx);
    const label = dir === 'ref-to-target' ? `参考 → ${item.targetPreset}` : `${item.targetPreset} → 参考`;
    if (!WIN.confirm(`确定用「${getRegexName(srcRx)}」覆盖同步正则（${label}）吗？`)) return;

    try {
      await RX.updateRegexes(dstPreset, (list) =>
        list.map((rx) => {
          if (getRegexId(rx) !== dstId) return rx;
          const next = JSON.parse(JSON.stringify(srcRx));
          next.id = getRegexId(rx);
          if ('script_id' in next) next.script_id = getRegexId(rx);
          return next;
        })
      );
      res.diffs = res.diffs.filter((d) => d.key !== diffKey);
      res.sameItems.push({
        refPreset: item.refPreset,
        targetPreset: item.targetPreset,
        refRx: srcRx,
        targetRx: srcRx,
      });
      notify(`已同步正则：${label}`, 'success');
      if (dstPreset === state.currentPreset) await refreshCurrentPreset(true);
      else renderModalContent(true);
    } catch (err) {
      notify(`正则同步失败：${err.message}`, 'error');
    }
  }

  async function copyMissingComparedRegex(listType, idx) {
    const res = state.crossRegexResult;
    if (!res) return;
    const arr = listType === 'missing' ? res.missingInTargets : res.extraInTargets;
    const item = arr[idx];
    if (!item) return;

    const dstPreset = listType === 'missing' ? item.targetPreset : item.refPreset;
    try {
      await RX.updateRegexes(dstPreset, (list) => {
        const copy = list.slice();
        copy.push(cloneRegexForTarget(item.rx, copy, ''));
        return copy;
      });
      arr.splice(idx, 1);
      notify(`已将正则「${getRegexName(item.rx)}」缝合到「${dstPreset}」`, 'success');
      if (dstPreset === state.currentPreset) await refreshCurrentPreset(true);
      else renderModalContent(true);
    } catch (err) {
      notify(`缝合正则失败：${err.message}`, 'error');
    }
  }

  async function copyAllMissingRegexesToTargets() {
    const res = state.crossRegexResult;
    if (!res || res.missingInTargets.length === 0) return;
    if (!WIN.confirm(`确定一键补齐全部 ${res.missingInTargets.length} 条缺少的正则吗？`)) return;

    const byPreset = new Map();
    res.missingInTargets.forEach((m) => {
      if (!byPreset.has(m.targetPreset)) byPreset.set(m.targetPreset, []);
      byPreset.get(m.targetPreset).push(m.rx);
    });

    let okPresets = 0;
    for (const [dstPreset, rxList] of byPreset.entries()) {
      try {
        await RX.updateRegexes(dstPreset, (list) => {
          const copy = list.slice();
          for (const rx of rxList) {
            copy.push(cloneRegexForTarget(rx, copy, ''));
          }
          return copy;
        });
        okPresets++;
      } catch (err) {
        console.error(`[NNPR] 补齐正则到 ${dstPreset} 失败:`, err);
      }
    }
    res.missingInTargets = [];
    notify(`已一键补齐缺失正则到 ${okPresets} 个预设`, 'success');
    await refreshCurrentPreset(true);
  }

  async function unifyComparedPairState(presetA, idA, presetB, idB, mode) {
    const pairs = [
      [presetA, idA],
      [presetB, idB],
    ];
    try {
      for (const [pName, pid] of pairs) {
        await PR.updatePrompts(pName, (list) =>
          list.map((p) => {
            if (getPromptId(p) !== pid) return p;
            if (mode === 'on') return { ...p, enabled: true };
            if (mode === 'off') return { ...p, enabled: false };
            return p;
          })
        );
      }
      notify(mode === 'on' ? '两边已统一开启' : '两边已统一关闭', 'success');
    } catch (err) {
      notify(`统一状态失败：${err.message}`, 'error');
    }
  }

  async function syncComparedPromptMeta(refPreset, refId, targetPreset, targetId) {
    if (
      !WIN.confirm(
        `确定只把这条目的「开关状态 / 角色 / 插入位置(@D)」从「${refPreset}」同步到「${targetPreset}」吗？\n（不会改动条目正文，也绝不动温度/Top P 等采样参数）`
      )
    ) {
      return;
    }
    try {
      const refPrompts = await PR.getPrompts(refPreset);
      const src = refPrompts.find((p) => getPromptId(p) === refId);
      if (!src) {
        notify('未找到参考预设源条目', 'warning');
        return;
      }
      const posInfo = getPromptPositionInfo(src);
      await PR.updatePrompts(targetPreset, (list) =>
        list.map((p) => {
          if (getPromptId(p) !== targetId) return p;
          const next = { ...p, enabled: Boolean(src.enabled) };
          if (!isPlaceholderPrompt(next)) {
            next.role = getPromptRole(src);
            applyPromptPosition(next, posInfo);
          }
          return next;
        })
      );
      notify(`已将开关/角色/插入位置同步至「${targetPreset}」`, 'success');
    } catch (err) {
      notify(`同步设置失败：${err.message}`, 'error');
    }
  }

  async function saveCrossMerge(diffKey, saveTarget) {
    const res = state.crossCompareResult;
    if (!res) return;
    const item = res.diffs.find((d) => d.key === diffKey);
    if (!item) return;
    const newText = state.crossMergeDraft;

    try {
      if (saveTarget === 'ref' || saveTarget === 'both') {
        await PR.updatePrompts(item.refPreset, (list) =>
          list.map((p) => (getPromptId(p) === getPromptId(item.refEntry) ? { ...p, content: newText } : p))
        );
        item.refEntry.content = newText;
      }
      if (saveTarget === 'target' || saveTarget === 'both') {
        await PR.updatePrompts(item.targetPreset, (list) =>
          list.map((p) => (getPromptId(p) === getPromptId(item.targetEntry) ? { ...p, content: newText } : p))
        );
        item.targetEntry.content = newText;
      }

      if (normalizeTextForCompare(item.refEntry.content) === normalizeTextForCompare(item.targetEntry.content)) {
        res.diffs = res.diffs.filter((d) => d.key !== diffKey);
        res.sameItems.push({
          refPreset: item.refPreset,
          targetPreset: item.targetPreset,
          refEntry: item.refEntry,
          targetEntry: item.targetEntry,
        });
        state.crossMergeKey = null;
      }
      const labelMap = { ref: '参考预设', target: `对比预设「${item.targetPreset}」`, both: '两个预设（已合并对齐）' };
      notify(`已保存到 ${labelMap[saveTarget]}`, 'success');
      renderModalContent(true);
    } catch (err) {
      notify(`保存失败：${err.message}`, 'error');
    }
  }

  async function runCrossBatchPreview() {
    const findStr = state.crossBatchFind;
    if (!findStr) {
      notify('请先输入查找内容', 'warning');
      return;
    }
    const pool = getActiveScanPool();
    if (pool.length === 0) {
      notify('当前扫描名单为空，请先在「扫描名单」勾选要扫描的预设', 'warning');
      return;
    }

    const opts = {
      caseSensitive: state.crossBatchCase,
      skipMacros: state.crossBatchSkipMacros,
      wholeWord: state.crossBatchWholeWord,
    };

    state.crossBatchLoading = true;
    state.crossBatchPreview = null;
    state.crossBatchSelectedPresets.clear();
    renderModalContent(true);

    const matchedPresets = [];
    let totalMatches = 0;

    try {
      for (let i = 0; i < pool.length; i++) {
        const pName = pool[i];
        if (i % 4 === 0 || i === pool.length - 1) {
          state.crossBatchProgress = `正在扫描 (${i + 1}/${pool.length})：${pName}`;
          renderModalContent(true);
        }
        const prompts = await PR.getPrompts(pName);
        const hitEntries = [];
        let presetHits = 0;
        for (const p of prompts) {
          if (state.crossBatchScope === 'on' && !p.enabled) continue;
          if (state.crossBatchScope === 'off' && p.enabled) continue;
          const cnt = runSafeReplace(p.content || '', findStr, '', opts).count;
          if (cnt > 0) {
            presetHits += cnt;
            hitEntries.push({ id: getPromptId(p), name: p.name || getPromptId(p), count: cnt });
          }
        }
        if (hitEntries.length > 0) {
          totalMatches += presetHits;
          matchedPresets.push({ preset: pName, totalHits: presetHits, entries: hitEntries });
          state.crossBatchSelectedPresets.add(pName);
        }
      }
      state.crossBatchPreview = { scannedCount: pool.length, totalMatches, presets: matchedPresets };
      notify(`扫描完 ${pool.length} 个预设，命中 ${matchedPresets.length} 个共 ${totalMatches} 处`, 'success');
    } catch (err) {
      notify(`扫描失败：${err.message}`, 'error');
    } finally {
      state.crossBatchLoading = false;
      state.crossBatchProgress = '';
      renderModalContent(true);
    }
  }

  async function executeCrossBatchReplace() {
    const findStr = state.crossBatchFind;
    const targets = Array.from(state.crossBatchSelectedPresets);
    if (!findStr || targets.length === 0) return;
    if (!WIN.confirm(`确定在已勾选的 ${targets.length} 个预设中执行批量替换吗？（只替换条目正文，不动采样参数）`)) return;

    const opts = {
      caseSensitive: state.crossBatchCase,
      skipMacros: state.crossBatchSkipMacros,
      wholeWord: state.crossBatchWholeWord,
    };
    const replacement = state.crossBatchReplace;

    state.crossBatchLoading = true;
    let updatedPresets = 0;
    let updatedEntries = 0;

    try {
      for (let i = 0; i < targets.length; i++) {
        const pName = targets[i];
        state.crossBatchProgress = `正在写入 (${i + 1}/${targets.length})：${pName}`;
        renderModalContent(true);
        let pChanged = 0;
        await PR.updatePrompts(pName, (list) =>
          list.map((p) => {
            if (state.crossBatchScope === 'on' && !p.enabled) return p;
            if (state.crossBatchScope === 'off' && p.enabled) return p;
            const content = p.content || '';
            const res = runSafeReplace(content, findStr, replacement, opts);
            if (res.count === 0) return p;
            pChanged++;
            return { ...p, content: res.text };
          })
        );
        if (pChanged > 0) {
          updatedPresets++;
          updatedEntries += pChanged;
        }
      }
      state.crossBatchPreview = null;
      state.crossBatchSelectedPresets.clear();
      notify(`跨预设替换完成：共更新 ${updatedPresets} 个预设、${updatedEntries} 条条目`, 'success');
    } catch (err) {
      notify(`跨预设替换失败：${err.message}`, 'error');
    } finally {
      state.crossBatchLoading = false;
      state.crossBatchProgress = '';
      renderModalContent(true);
    }
  }

  async function openCrossBatchInlineEdit(presetName, promptId) {
    try {
      const prompts = await PR.getPrompts(presetName);
      const found = prompts.find((p) => getPromptId(p) === promptId);
      if (!found) {
        notify('未找到该条目', 'warning');
        return;
      }
      state.crossBatchEditTarget = {
        preset: presetName,
        id: promptId,
        name: found.name || promptId,
        content: found.content || '',
      };
      renderModalContent(true);
    } catch (err) {
      notify(`读取条目失败：${err.message}`, 'error');
    }
  }

  async function saveCrossBatchInlineEdit() {
    const t = state.crossBatchEditTarget;
    if (!t) return;
    try {
      await PR.updatePrompts(t.preset, (list) =>
        list.map((p) => (getPromptId(p) === t.id ? { ...p, content: t.content } : p))
      );
      notify(`已保存「${t.preset}」中的「${t.name}」`, 'success');
      state.crossBatchEditTarget = null;
      renderModalContent(true);
    } catch (err) {
      notify(`保存失败：${err.message}`, 'error');
    }
  }

  async function runCrossFindPrompts() {
    const q = state.crossFindQuery.trim().toLowerCase();
    if (!q) {
      notify('请先输入要找的关键词', 'warning');
      return;
    }
    const pool = getActiveScanPool();
    if (pool.length === 0) {
      notify('当前扫描名单为空，请先在「扫描名单」选择范围', 'warning');
      return;
    }

    state.crossFindLoading = true;
    state.crossFindResults = null;
    renderModalContent(true);

    const results = [];
    try {
      for (let i = 0; i < pool.length; i++) {
        const pName = pool[i];
        if (i % 4 === 0 || i === pool.length - 1) {
          state.crossFindProgress = `正在搜索 (${i + 1}/${pool.length})：${pName}`;
          renderModalContent(true);
        }
        const prompts = await PR.getPrompts(pName);
        for (const p of prompts) {
          const title = p.name || '';
          const content = p.content || '';
          const hitTitle = title.toLowerCase().includes(q);
          const idx = content.toLowerCase().indexOf(q);
          if (hitTitle || idx >= 0) {
            let snippet = '';
            if (idx >= 0) {
              const s = Math.max(0, idx - 24);
              const end = Math.min(content.length, idx + q.length + 46);
              snippet = (s > 0 ? '…' : '') + content.slice(s, end).replace(/\s+/g, ' ') + (end < content.length ? '…' : '');
            } else {
              snippet = content.slice(0, 65).replace(/\s+/g, ' ') + (content.length > 65 ? '…' : '');
            }
            results.push({
              preset: pName,
              id: getPromptId(p),
              name: title || getPromptId(p),
              enabled: Boolean(p.enabled),
              snippet,
            });
          }
        }
      }
      state.crossFindResults = { scannedCount: pool.length, items: results };
      notify(`搜完 ${pool.length} 个预设，找到 ${results.length} 条匹配`, 'success');
    } catch (err) {
      notify(`搜索失败：${err.message}`, 'error');
    } finally {
      state.crossFindLoading = false;
      state.crossFindProgress = '';
      renderModalContent(true);
    }
  }

  async function toggleCrossFoundPrompt(presetName, promptId) {
    const item = state.crossFindResults?.items?.find((x) => x.preset === presetName && x.id === promptId);
    const nextEnabled = item ? !item.enabled : true;
    try {
      await PR.updatePrompts(presetName, (list) =>
        list.map((p) => (getPromptId(p) === promptId ? { ...p, enabled: nextEnabled } : p))
      );
      if (item) item.enabled = nextEnabled;
      notify(`已${nextEnabled ? '开启' : '关闭'}「${presetName}」中的该条目`, 'success');
      renderModalContent(true);
    } catch (err) {
      notify(`切换失败：${err.message}`, 'error');
    }
  }

  async function jumpToCrossFoundPrompt(presetName, promptId) {
    await openPreset(presetName);
    const found = state.prompts.find((p) => getPromptId(p) === promptId);
    if (found) {
      state.selectedPromptId = promptId;
      const dKey = `${presetName}:${promptId}`;
      const savedDraft = state.unsavedDrafts[dKey];
      state.singleDraftName = savedDraft ? savedDraft.name : found.name || '';
      state.singleDraftContent = savedDraft ? savedDraft.content : found.content || '';
      state.presetTab = 'replace';
      state.replaceSubTab = 'single';
      renderModalContent(false);
    }
  }

  // ===== 宁宁全家桶通用公共字体库 (ning_shared_fonts_db) + 字体/CSS 皮肤 =====
  function openSharedFontDb() {
    return new Promise((resolve, reject) => {
      try {
        const idb = WIN.indexedDB || (typeof indexedDB !== 'undefined' ? indexedDB : null);
        if (!idb) return reject(new Error('当前环境不支持本地字体库'));
        const req = idb.open(SHARED_FONT_DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(SHARED_FONT_STORE_NAME)) {
            db.createObjectStore(SHARED_FONT_STORE_NAME, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('打开公共字体库失败'));
      } catch (err) {
        reject(err);
      }
    });
  }

  function readSharedActiveFontMeta() {
    try {
      const raw = WIN.localStorage.getItem(SHARED_FONT_ACTIVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.id ? parsed : null;
    } catch {
      return null;
    }
  }

  function broadcastSharedFontChange(detail) {
    try {
      if (detail && detail.syncActive) {
        if (detail.id) {
          WIN.localStorage.setItem(
            SHARED_FONT_ACTIVE_KEY,
            JSON.stringify({
              id: detail.id,
              name: detail.name || '',
              size: detail.size || 0,
              updatedAt: Date.now(),
            })
          );
        } else {
          WIN.localStorage.removeItem(SHARED_FONT_ACTIVE_KEY);
        }
      }
    } catch {
      // ignore
    }
    try {
      WIN.dispatchEvent(
        new CustomEvent(SHARED_FONT_SYNC_EVENT, {
          detail: Object.assign({ source: PLUGIN_SOURCE_ID }, detail || {}),
        })
      );
    } catch {
      // ignore
    }
  }

  async function refreshSharedFontList() {
    try {
      const db = await openSharedFontDb();
      const metaList = await new Promise((resolve, reject) => {
        const list = [];
        const tx = db.transaction(SHARED_FONT_STORE_NAME, 'readonly');
        const req = tx.objectStore(SHARED_FONT_STORE_NAME).openCursor();
        req.onsuccess = (ev) => {
          const cursor = ev.target.result;
          if (!cursor) { resolve(list); return; }
          const r = cursor.value || {};
          list.push({
            id: r.id,
            name: r.name || '未命名字体',
            displayName: r.displayName || String(r.name || '未命名字体').replace(/\.(ttf|otf|woff2?|ttc)$/i, ''),
            size: Number(r.size || 0),
            mime: r.mime || 'font/ttf',
            addedAt: Number(r.addedAt || r.updatedAt || 0),
            updatedAt: Number(r.updatedAt || r.addedAt || 0),
          });
          cursor.continue();
        };
        req.onerror = () => reject(req.error);
      });
      try { db.close(); } catch { /* ignore */ }
      state.sharedFonts = metaList
        .sort((a, b) => b.addedAt - a.addedAt || a.displayName.localeCompare(b.displayName, 'zh-CN'));
      state.sharedFontsLoaded = true;
      return state.sharedFonts;
    } catch {
      state.sharedFontsLoaded = true;
      return state.sharedFonts;
    }
  }

  async function importLocalFontFiles(fileList) {
    const valid = Array.from(fileList || []).filter((f) => f && /\.(ttf|otf|woff2?|ttc)$/i.test(f.name || ''));
    if (!valid.length) {
      notify('未找到可用的字体文件（支持 .ttf / .otf / .woff2 / .woff / .ttc）', 'error');
      return;
    }
    try {
      const existing = await refreshSharedFontList();
      const existKey = new Set(existing.map((x) => `${String(x.name).toLowerCase()}::${x.size}`));
      const toAdd = [];
      let skipped = 0;
      for (const f of valid) {
        const key = `${String(f.name).toLowerCase()}::${f.size}`;
        if (existKey.has(key)) {
          skipped++;
          continue;
        }
        existKey.add(key);
        const buf = await f.arrayBuffer();
        toAdd.push({
          id: 'sf_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
          name: f.name,
          displayName: String(f.name).replace(/\.(ttf|otf|woff2?|ttc)$/i, ''),
          size: f.size || buf.byteLength,
          mime: f.type || 'font/ttf',
          buffer: buf,
          addedAt: Date.now(),
        });
      }
      if (toAdd.length) {
        const db = await openSharedFontDb();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(SHARED_FONT_STORE_NAME, 'readwrite');
          const os = tx.objectStore(SHARED_FONT_STORE_NAME);
          for (const rec of toAdd) os.put(rec);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error || new Error('写入公共字体库失败'));
        });
        try { db.close(); } catch { /* ignore */ }
      }
      await refreshSharedFontList();
      if (toAdd.length) {
        await selectSharedFontById(toAdd[0].id, { silent: true });
        notify(`已导入 ${toAdd.length} 个字体到全家桶公共库${skipped ? `（跳过 ${skipped} 个重复）` : ''}`, 'success');
      } else {
        notify(`所选 ${skipped} 个字体均已在公共库中，已自动跳过`, 'info');
        broadcastSharedFontChange({ listUpdated: true });
        renderModalContent(true);
      }
    } catch (err) {
      notify(`导入公共字体失败：${err.message || err}`, 'error');
    }
  }

  async function loadSharedFontById(fontId) {
    if (!fontId || state.localFontLoading) return false;
    if (state.localFontObjectUrl && state.localFontLoadedId === fontId) {
      applyCustomFontAndCss();
      return true;
    }
    state.localFontLoading = true;
    try {
      const db = await openSharedFontDb();
      const rec = await new Promise((resolve, reject) => {
        const tx = db.transaction(SHARED_FONT_STORE_NAME, 'readonly');
        const req = tx.objectStore(SHARED_FONT_STORE_NAME).get(fontId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
      try { db.close(); } catch { /* ignore */ }
      if (rec && rec.buffer) {
        const UrlApi = WIN.URL || URL;
        const BlobCtor = WIN.Blob || Blob;
        if (state.localFontObjectUrl) {
          try { UrlApi.revokeObjectURL(state.localFontObjectUrl); } catch { /* ignore */ }
        }
        state.localFontSeq = (state.localFontSeq || 0) + 1;
        state.localFontObjectUrl = UrlApi.createObjectURL(new BlobCtor([rec.buffer], { type: rec.mime || 'font/ttf' }));
        state.localFontLoadedId = rec.id;
        state.store.localFontId = rec.id;
        state.store.localFontName = rec.name || rec.displayName || '';
        state.store.localFontSize = rec.size || rec.buffer.byteLength || 0;
        applyCustomFontAndCss();
        return true;
      }
      return false;
    } catch {
      return false;
    } finally {
      state.localFontLoading = false;
    }
  }

  async function selectSharedFontById(fontId, opts = {}) {
    if (!fontId) return;
    state.store.fontPreset = 'local';
    state.store.localFontId = fontId;
    const ok = await loadSharedFontById(fontId);
    if (!ok) {
      if (!opts.silent) notify('未能读取该字体，可能已在其他插件中删除', 'error');
      await refreshSharedFontList();
      renderModalContent(true);
      return;
    }
    saveStore();
    broadcastSharedFontChange({
      listUpdated: true,
      syncActive: Boolean(state.store.syncSharedFont),
      id: state.store.localFontId,
      name: state.store.localFontName,
      size: state.store.localFontSize,
    });
    if (!opts.silent) {
      notify(`已切换字体「${String(state.store.localFontName).replace(/\.(ttf|otf|woff2?|ttc)$/i, '')}」`, 'success');
    }
    renderModalContent(true);
  }

  async function loadLocalFontFromDb() {
    if (!state.sharedFontsLoaded) await refreshSharedFontList();
    let targetId = state.store.localFontId;
    if (state.store.syncSharedFont === true) {
      const sharedActive = readSharedActiveFontMeta();
      if (sharedActive && sharedActive.id && state.sharedFonts.some((x) => x.id === sharedActive.id)) {
        targetId = sharedActive.id;
      }
    }
    if (!targetId || !state.sharedFonts.some((x) => x.id === targetId)) {
      // 严禁擅自拿 sharedFonts[0] 顶包，也不强改 fontPreset 避免点进本地/共享字体面板时瞬间弹回
      state.store.localFontId = '';
      state.localFontObjectUrl = '';
      state.localFontLoadedId = '';
      saveStore();
      applyCustomFontAndCss();
      return;
    }
    await loadSharedFontById(targetId);
  }

  async function deleteSharedFontById(fontId) {
    if (!fontId) return;
    try {
      const db = await openSharedFontDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(SHARED_FONT_STORE_NAME, 'readwrite');
        tx.objectStore(SHARED_FONT_STORE_NAME).delete(fontId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      try { db.close(); } catch { /* ignore */ }
    } catch {
      // ignore
    }
    const wasActive = state.store.localFontId === fontId || state.localFontLoadedId === fontId;
    if (wasActive) {
      if (state.localFontObjectUrl) {
        try { (WIN.URL || URL).revokeObjectURL(state.localFontObjectUrl); } catch { /* ignore */ }
      }
      state.localFontObjectUrl = '';
      state.localFontLoadedId = '';
      state.store.localFontId = '';
      state.store.localFontName = '';
      state.store.localFontSize = 0;
    }
    await refreshSharedFontList();
    if (wasActive) {
      saveStore();
      applyCustomFontAndCss();
    }
    broadcastSharedFontChange({
      listUpdated: true,
      syncActive: wasActive && Boolean(state.store.syncSharedFont),
      id: state.store.localFontId || '',
      name: state.store.localFontName || '',
      size: state.store.localFontSize || 0,
    });
    notify('已从公共字体库删除该字体', 'info');
    renderModalContent(true);
  }

  async function clearAllSharedFonts() {
    if (!WIN.confirm('确定清空「宁宁全家桶公共字体库」吗？清空后其他宁宁插件也需重新导入字体。')) return;
    try {
      const db = await openSharedFontDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(SHARED_FONT_STORE_NAME, 'readwrite');
        tx.objectStore(SHARED_FONT_STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      try { db.close(); } catch { /* ignore */ }
    } catch {
      // ignore
    }
    if (state.localFontObjectUrl) {
      try { (WIN.URL || URL).revokeObjectURL(state.localFontObjectUrl); } catch { /* ignore */ }
    }
    state.localFontObjectUrl = '';
    state.localFontLoadedId = '';
    state.sharedFonts = [];
    state.store.localFontId = '';
    state.store.localFontName = '';
    state.store.localFontSize = 0;
    if (state.store.fontPreset === 'local') state.store.fontPreset = 'default';
    saveStore();
    applyCustomFontAndCss();
    broadcastSharedFontChange({ listUpdated: true, syncActive: Boolean(state.store.syncSharedFont), id: '' });
    notify('已清空公共字体库', 'info');
    renderModalContent(true);
  }

  function applyCustomFontAndCss() {
    const preset = state.store.fontPreset || 'default';
    const customUrl = (state.store.customFontUrl || '').trim();
    const customName = (state.store.customFontName || '').trim() || 'NNPRESET_CustomFont';
    const fontSize = Math.max(12, Math.min(18, Number(state.store.fontSize || 13)));

    let linkEl = DOC.getElementById(CUSTOM_FONT_LINK_ID);
    let fontFaceCss = '';
    let fontStack = '';

    if (preset === 'serif') {
      fontStack = '"Songti SC", "Noto Serif SC", "Source Han Serif SC", "STSong", Georgia, serif';
    } else if (preset === 'round') {
      fontStack = '"PingFang SC", "Hiragino Maru Gothic ProN", "YouYuan", "Microsoft YaHei", sans-serif';
    } else if (preset === 'mono') {
      fontStack = '"JetBrains Mono", "Fira Code", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    } else if (preset === 'custom' && customUrl && /^https?:\/\//i.test(customUrl)) {
      const isDirectFont = /\.(woff2?|ttf|otf)(\?.*)?$/i.test(customUrl);
      if (isDirectFont) {
        if (linkEl) linkEl.remove();
        const safeUrl = customUrl.replace(/["'\\()\r\n;{}]/g, '');
        const safeName = customName.replace(/["'\\;{}\r\n]/g, '');
        fontFaceCss = `@font-face { font-family: "${safeName}"; src: url("${safeUrl}"); font-display: swap; }`;
        fontStack = `"${safeName}", -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
      } else {
        if (!linkEl) {
          linkEl = DOC.createElement('link');
          linkEl.id = CUSTOM_FONT_LINK_ID;
          linkEl.rel = 'stylesheet';
          DOC.head.appendChild(linkEl);
        }
        if (linkEl.href !== customUrl) linkEl.href = customUrl;
        if (state.store.customFontName && state.store.customFontName.trim()) {
          const safeName = state.store.customFontName.trim().replace(/["'\\\r\n]/g, '');
          fontStack = `"${safeName}", -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
        }
      }
    } else if (preset === 'local') {
      if (linkEl) linkEl.remove();
      if (state.localFontObjectUrl) {
        const dynFamily = `NNPRESET_LocalFont_${state.localFontSeq || 1}`;
        fontFaceCss = `@font-face { font-family: "${dynFamily}"; src: url("${state.localFontObjectUrl}"); font-display: swap; }`;
        fontStack = `"${dynFamily}", -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
      } else if (state.store.localFontId) {
        loadLocalFontFromDb();
      }
    } else {
      if (linkEl) linkEl.remove();
    }

    let fontStyleEl = DOC.getElementById(CUSTOM_FONT_STYLE_ID);
    if (!fontStyleEl) {
      fontStyleEl = DOC.createElement('style');
      fontStyleEl.id = CUSTOM_FONT_STYLE_ID;
      DOC.head.appendChild(fontStyleEl);
    }
    fontStyleEl.textContent = `
      ${fontFaceCss}
      #${ROOT_ID}, #${ROOT_ID} button, #${ROOT_ID} input, #${ROOT_ID} select, #${ROOT_ID} textarea {
        ${fontStack ? `font-family: ${fontStack} !important;` : ''}
      }
      #${ROOT_ID} { font-size: ${fontSize}px; }
      #${ROOT_ID} .nnpr-textarea { font-size: ${fontSize}px; }
    `;

    let cssEl = DOC.getElementById(CUSTOM_CSS_STYLE_ID);
    if (!cssEl) {
      cssEl = DOC.createElement('style');
      cssEl.id = CUSTOM_CSS_STYLE_ID;
      DOC.head.appendChild(cssEl);
    }
    cssEl.textContent = state.store.customCss || '';
  }

  function buildAiThemePromptMd() {
    return `# ${APP_NAME} · 自定义 CSS 美化需求说明书 (v${VERSION})

请帮我为 SillyTavern「${APP_NAME}」编写一段可直接粘贴生效的 **纯 CSS** 主题美化代码。

## 1. 作用域与安全要求
- 所有选择器必须限定在 \`#${ROOT_ID}\`（主面板容器）或 \`#${FLOAT_BTN_ID}\`（悬浮球）下，**不要污染酒馆主界面**。
- 输出纯 CSS 代码即可（无需 \`<style>\` 标签），兼容手机端与桌面端。

## 2. 核心 CSS 变量（改变量即可全局换色）
\`\`\`css
#${ROOT_ID} {
  --nn-bg: linear-gradient(145deg, rgba(38, 46, 64, 0.44), rgba(20, 24, 36, 0.34));
  --nn-surface: rgba(255, 255, 255, 0.09);
  --nn-surface-hover: rgba(255, 255, 255, 0.16);
  --nn-border: rgba(255, 255, 255, 0.22);
  --nn-text: #f3f1eb;
  --nn-text-muted: rgba(235, 232, 224, 0.72);
  --nn-accent: #a6c4f0;
  --nn-accent-soft: rgba(166, 196, 240, 0.22);
  --nn-accent-text: #10141c;
  --nn-green: #88d1a0;
  --nn-red: #f09595;
  --nn-input-bg: rgba(14, 18, 28, 0.34);
  --nn-blur: blur(20px) saturate(165%);
  --nn-shadow: 0 22px 54px rgba(0, 0, 0, 0.36);
}
\`\`\`

## 3. 常用区域选择器
- 主窗口：\`.nnpr-modal\`、\`.nnpr-header\`、\`.nnpr-body\`
- 二级居中弹窗（更新日志 / 大窗精修 / Diff）：\`.nnpr-subdialog\`
- 卡片与条目：\`.nnpr-card\`、\`.nnpr-row\`、\`.nnpr-section-head\`
- 按钮与胶囊：\`.nnpr-btn\`、\`.nnpr-btn-primary\`、\`.nnpr-btn-danger\`、\`.nnpr-pill\`、\`.nnpr-pill.active\`
- 输入框与开关：\`.nnpr-input\`、\`.nnpr-textarea\`、\`.nnpr-select\`、\`.nnpr-switch.on\`
- 悬浮球：\`#${FLOAT_BTN_ID}\`

## 4. 我想要的风格（这里填你的喜好）
- 例如：奶油樱花粉 / 冰川蓝玻璃 / 暗夜鎏金 / 复古羊皮纸，圆角柔和，文字对比度清晰不伤眼。
`;
  }

  function closeSubdialog() {
    const old = DOC.getElementById('nnpr-subdialog-mask');
    if (old) old.remove();
  }

  function openSubdialog({ title = '', bodyHtml = '', footerHtml = '', onMount = null }) {
    closeSubdialog();
    const root = ensureModalShell();
    const mask = DOC.createElement('div');
    mask.id = 'nnpr-subdialog-mask';
    mask.className = 'nnpr-subdialog-mask';
    mask.innerHTML = `
      <div class="nnpr-subdialog" role="dialog" aria-modal="true">
        <div class="nnpr-toolbar" style="justify-content:space-between; border-bottom:1px solid var(--nn-border); padding-bottom:8px;">
          <strong style="font-size:14px;">${escapeHtml(title)}</strong>
          <button type="button" class="nnpr-btn nnpr-btn-icon" id="nnpr-subdialog-close">✕</button>
        </div>
        <div class="nnpr-subdialog-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="nnpr-toolbar" style="justify-content:flex-end; border-top:1px solid var(--nn-border); padding-top:8px;">${footerHtml}</div>` : ''}
      </div>
    `;
    root.appendChild(mask);
    mask.addEventListener('click', (ev) => {
      if (ev.target === mask) closeSubdialog();
    });
    mask.querySelector('#nnpr-subdialog-close')?.addEventListener('click', closeSubdialog);
    if (typeof onMount === 'function') onMount(mask);
    return mask;
  }

  function openChangelogDialog() {
    const bodyHtml = CHANGELOG.map(
      (rel, idx) => `
      <div class="nnpr-card" style="padding:10px 12px;">
        <div class="nnpr-toolbar" style="justify-content:space-between;">
          <strong>v${escapeHtml(rel.ver)} ${idx === 0 ? '<span class="nnpr-badge nnpr-badge-blue">当前版本</span>' : ''}</strong>
          <span class="nnpr-muted">${escapeHtml(rel.date)}</span>
        </div>
        <ul style="margin:6px 0 0 18px; padding:0; display:flex; flex-direction:column; gap:4px; font-size:12.5px;">
          ${rel.items.map((it) => `<li>${escapeHtml(it)}</li>`).join('')}
        </ul>
      </div>`
    ).join('');
    openSubdialog({
      title: `📜 ${APP_NAME} 更新日志`,
      bodyHtml,
      footerHtml: `<button type="button" class="nnpr-btn nnpr-btn-primary nnpr-btn-sm" id="nnpr-chg-ok">知道了</button>`,
      onMount: (mask) => {
        mask.querySelector('#nnpr-chg-ok')?.addEventListener('click', closeSubdialog);
      },
    });
  }

  function openBigTextEditor({ title, initialText, subtitle = '', onSave }) {
    const initStr = String(initialText || '');
    openSubdialog({
      title: `🪟 大窗精修 · ${title || '提示词'}`,
      bodyHtml: `
        ${subtitle ? `<div class="nnpr-muted">${escapeHtml(subtitle)}</div>` : ''}
        <div class="nnpr-toolbar" style="justify-content:space-between;">
          <span class="nnpr-muted" id="nnpr-big-ed-stat">约 ${initStr.length} 字 / ~${estimateTokens(initStr)} tok</span>
          <div style="display:flex; gap:5px;">
            <button type="button" class="nnpr-btn nnpr-btn-sm" id="nnpr-big-ed-undo" disabled>↩ 撤销</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" id="nnpr-big-ed-copy">📋 复制</button>
          </div>
        </div>
        <textarea class="nnpr-textarea" id="nnpr-big-ed-ta" style="min-height:52vh; flex:1; line-height:1.6;">${escapeHtml(initStr)}</textarea>
      `,
      footerHtml: `
        <button type="button" class="nnpr-btn nnpr-btn-sm" id="nnpr-big-ed-cancel">取消</button>
        <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" id="nnpr-big-ed-save">💾 应用修改</button>
      `,
      onMount: (mask) => {
        const ta = mask.querySelector('#nnpr-big-ed-ta');
        const stat = mask.querySelector('#nnpr-big-ed-stat');
        const undoBtn = mask.querySelector('#nnpr-big-ed-undo');
        const undoStack = [initStr];
        let undoTimer = null;
        const syncStat = () => {
          if (stat && ta) stat.textContent = `约 ${ta.value.length} 字 / ~${estimateTokens(ta.value)} tok`;
          if (undoBtn) undoBtn.disabled = undoStack.length <= 1;
        };
        ta?.addEventListener('input', () => {
          syncStat();
          clearTimeout(undoTimer);
          undoTimer = setTimeout(() => {
            if (ta && undoStack[undoStack.length - 1] !== ta.value) {
              undoStack.push(ta.value);
              if (undoStack.length > 40) undoStack.shift();
              syncStat();
            }
          }, 350);
        });
        undoBtn?.addEventListener('click', () => {
          if (!ta || undoStack.length <= 1) return;
          if (undoStack[undoStack.length - 1] === ta.value) undoStack.pop();
          ta.value = undoStack[undoStack.length - 1] ?? initStr;
          syncStat();
          ta.focus();
        });
        mask.querySelector('#nnpr-big-ed-copy')?.addEventListener('click', () => {
          copyTextToClipboard(ta?.value || '').then((ok) => notify(ok ? '已复制正文' : '复制失败', ok ? 'success' : 'error'));
        });
        mask.querySelector('#nnpr-big-ed-cancel')?.addEventListener('click', closeSubdialog);
        mask.querySelector('#nnpr-big-ed-save')?.addEventListener('click', () => {
          const val = ta ? ta.value : initStr;
          closeSubdialog();
          if (typeof onSave === 'function') onSave(val);
        });
      },
    });
  }

  function openDiffSubdialog(title, beforeText, afterText, labelBefore = '修改前 / 原条目', labelAfter = '修改后 / 新内容', extraHintHtml = '') {
    const diffHtml = renderLineDiffHtml(afterText, beforeText)
      .replace('＋ 绿底 = 参考预设独有', `＋ 绿底 = ${escapeHtml(labelAfter)} 新增`)
      .replace('－ 红底 = 对比预设独有', `－ 红底 = ${escapeHtml(labelBefore)} 移除`);
    openSubdialog({
      title: `🔍 红绿 Diff 对比 · ${title || ''}`,
      bodyHtml: `
        <div class="nnpr-muted">修改前约 ${String(beforeText || '').length} 字 (~${estimateTokens(beforeText || '')}t) → 修改后约 ${String(afterText || '').length} 字 (~${estimateTokens(afterText || '')}t)</div>
        ${extraHintHtml || ''}
        ${diffHtml.replace('max-height: 200px;', 'max-height: 58vh;')}
      `,
      footerHtml: `<button type="button" class="nnpr-btn nnpr-btn-primary nnpr-btn-sm" id="nnpr-diff-ok">关闭</button>`,
      onMount: (mask) => {
        const pane = mask.querySelector('.nnpr-diff-pane');
        if (pane) pane.style.maxHeight = '58vh';
        mask.querySelector('#nnpr-diff-ok')?.addEventListener('click', closeSubdialog);
      },
    });
  }

  function calcAiPreSendTokens() {
    const sysTok = 450;
    const pickedTok = state.prompts
      .filter((p) => state.aiSelectedIds.has(getPromptId(p)))
      .reduce((sum, p) => sum + estimateTokens(p.content || ''), 0);
    const refTok = state.aiRefPrompts
      .filter((p) => state.aiRefSelectedIds.has(getPromptId(p)))
      .reduce((sum, p) => sum + estimateTokens(p.content || ''), 0);
    const extraTok = estimateTokens(state.aiExtraSourceText || '');
    const instTok = estimateTokens(state.aiInstruction || '');
    const total = sysTok + pickedTok + refTok + extraTok + instTok;
    return { sysTok, pickedTok, refTok, extraTok, instTok, total };
  }

  function updateAiTokenMeterDom(root) {
    const el = root?.querySelector('#nnpr-ai-tok-meter');
    if (!el) return;
    const m = calcAiPreSendTokens();
    el.classList.remove('warn', 'danger');
    let badge = '✅ 上下文轻量';
    if (m.total >= 12000) {
      el.classList.add('danger');
      badge = '🚨 偏长预警（>12000t，建议减少勾选条目）';
    } else if (m.total >= 6000) {
      el.classList.add('warn');
      badge = '⚠️ 较长提醒（>6000t，注意模型上下文与费用）';
    }
    el.innerHTML = `
      <span>📊 发送前预估：<b>~${m.total} tok</b>（已选 ${m.pickedTok} + 参考 ${m.refTok} + 粘贴/指令 ${m.extraTok + m.instTok} + 系统 ~${m.sysTok}）</span>
      <span>${badge}</span>
    `;
  }

  // ===== 液态玻璃样式、红绿 Diff、导出纯文本 =====
  function applyGlassCustomStyle(root) {
    applyCustomFontAndCss();
    if (!root) return;
    const t = ALL_THEMES.includes(state.store.theme) ? state.store.theme : 'glass-dark';
    root.setAttribute('data-theme', t);
    const op = Math.max(15, Math.min(85, Number(state.store.glassOpacity ?? 38))) / 100;
    const opBot = Math.max(0.10, +(op - 0.08).toFixed(2));
    const blurPx = Math.max(4, Math.min(32, Number(state.store.glassBlur ?? 20)));
    if (t === 'glass-dark') {
      root.style.setProperty(
        '--nn-bg',
        `linear-gradient(145deg, rgba(38, 46, 64, ${op.toFixed(2)}), rgba(20, 24, 36, ${opBot.toFixed(2)}))`
      );
      root.style.setProperty('--nn-blur', `blur(${blurPx}px) saturate(165%)`);
      const subTop = Math.max(0.24, Math.min(0.56, +(op * 0.96).toFixed(2)));
      const subBot = Math.max(0.18, Math.min(0.48, +(subTop - 0.06).toFixed(2)));
      const subBlur = Math.max(26, Math.min(44, blurPx + 12));
      root.style.setProperty(
        '--nn-submodal-bg',
        `linear-gradient(145deg, rgba(66, 82, 114, ${subTop.toFixed(2)}), rgba(34, 42, 62, ${subBot.toFixed(2)}))`
      );
      root.style.setProperty('--nn-submodal-blur', `blur(${subBlur}px) saturate(190%)`);
    } else if (t === 'glass-ice') {
      const iceOp = Math.min(0.92, +(op * 0.72 + 0.30).toFixed(2));
      const iceBot = Math.min(0.86, +(op * 0.72 + 0.20).toFixed(2));
      root.style.setProperty(
        '--nn-bg',
        `linear-gradient(145deg, rgba(214, 236, 255, ${iceOp.toFixed(2)}), rgba(186, 220, 252, ${iceBot.toFixed(2)}))`
      );
      root.style.setProperty('--nn-blur', `blur(${Math.max(blurPx, 14)}px) saturate(185%)`);
      root.style.removeProperty('--nn-submodal-bg');
      root.style.removeProperty('--nn-submodal-blur');
    } else if (t === 'glass-ios26') {
      const iosOp = Math.min(0.92, +(op * 0.72 + 0.34).toFixed(2));
      const iosBot = Math.min(0.86, +(op * 0.72 + 0.22).toFixed(2));
      root.style.setProperty(
        '--nn-bg',
        `linear-gradient(150deg, rgba(248, 251, 255, ${iosOp.toFixed(2)}), rgba(232, 240, 250, ${iosBot.toFixed(2)}))`
      );
      root.style.setProperty('--nn-blur', `blur(${Math.max(blurPx, 18)}px) saturate(195%)`);
      root.style.removeProperty('--nn-submodal-bg');
      root.style.removeProperty('--nn-submodal-blur');
    } else {
      root.style.removeProperty('--nn-bg');
      root.style.removeProperty('--nn-blur');
      root.style.removeProperty('--nn-submodal-bg');
      root.style.removeProperty('--nn-submodal-blur');
    }
  }

  function renderLineDiffHtml(refText, targetText) {
    const a = normalizeTextForCompare(refText).split('\n');
    const b = normalizeTextForCompare(targetText).split('\n');

    if (a.length * b.length > 40000) {
      return `
        <div class="nnpr-diff-pane">
          <div class="nnpr-muted" style="margin-bottom:4px;">文本较长，已切换为上下对照视图：</div>
          <div class="nnpr-diff-line nnpr-diff-add">📌 参考预设：\n${escapeHtml(refText || '(空)')}</div>
          <div class="nnpr-diff-line nnpr-diff-del">📘 对比预设：\n${escapeHtml(targetText || '(空)')}</div>
        </div>
      `;
    }

    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        if (a[i] === b[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
        else dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }

    const lines = [];
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      if (a[i] === b[j]) {
        lines.push({ type: 'eq', text: a[i] });
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        lines.push({ type: 'add', text: a[i] });
        i++;
      } else {
        lines.push({ type: 'del', text: b[j] });
        j++;
      }
    }
    while (i < m) lines.push({ type: 'add', text: a[i++] });
    while (j < n) lines.push({ type: 'del', text: b[j++] });

    return `
      <div class="nnpr-muted" style="margin-top:6px;">
        <span class="nnpr-diff-line nnpr-diff-add" style="display:inline-block;">＋ 绿底 = 参考预设独有</span>
        <span class="nnpr-diff-line nnpr-diff-del" style="display:inline-block;">－ 红底 = 对比预设独有</span>
      </div>
      <div class="nnpr-diff-pane">
        ${lines
          .map((ln) => {
            if (ln.type === 'add') return `<span class="nnpr-diff-line nnpr-diff-add">＋ ${escapeHtml(ln.text)}</span>`;
            if (ln.type === 'del') return `<span class="nnpr-diff-line nnpr-diff-del">－ ${escapeHtml(ln.text)}</span>`;
            return `<span class="nnpr-diff-line nnpr-diff-eq">　 ${escapeHtml(ln.text)}</span>`;
          })
          .join('')}
      </div>
    `;
  }

  function formatPromptsAsReadableText(headerTitle, prompts) {
    const lines = [`# ${headerTitle}`, ''];
    for (const p of prompts) {
      const status = p.enabled ? '开' : '关';
      const role = getRoleBadgeInfo(p);
      lines.push(`## ${p.name || getPromptId(p)} [${status} · ${role.label} · ${getPosBadgeText(p)}]`);
      lines.push((p.content || '').trim() || '(空 / 占位符)');
      lines.push('');
    }
    return lines.join('\n').trim();
  }

  async function exportReadableText(title, prompts, asFile = false) {
    if (!prompts || prompts.length === 0) {
      notify('没有可导出的条目', 'warning');
      return;
    }
    const text = formatPromptsAsReadableText(title, prompts);
    if (!asFile) {
      const ok = await copyTextToClipboard(text);
      notify(ok ? `已复制「${title}」（共 ${prompts.length} 条）到剪贴板` : '复制失败，请检查剪贴板权限', ok ? 'success' : 'error');
      return;
    }
    try {
      const BlobCtor = WIN.Blob || Blob;
      const URLApi = WIN.URL || URL;
      const blob = new BlobCtor([text], { type: 'text/plain;charset=utf-8' });
      const url = URLApi.createObjectURL(blob);
      const a = DOC.createElement('a');
      a.href = url;
      a.download = `${title.replace(/[\\/:*?"<>|]/g, '_')}.txt`;
      a.rel = 'noopener';
      a.style.display = 'none';
      DOC.body.appendChild(a);
      a.click();
      setTimeout(() => {
        try {
          a.remove();
          URLApi.revokeObjectURL(url);
        } catch {
          // ignore
        }
      }, 15000);
      notify('已触发 .txt 下载（若独立浏览器拦截，请点复制纯文本）', 'info');
    } catch (err) {
      notify(`下载失败：${err.message}`, 'warning');
    }
  }

  function batchMoveSelectedToFolder(targetFolderId) {
    const ids = Array.from(state.batchSelectedIds);
    if (ids.length === 0) {
      notify('请先勾选至少一条提示词', 'warning');
      return;
    }
    const pData = getPresetStoreData(state.currentPreset);
    const idSet = new Set(ids);

    pData.folders.forEach((f) => {
      if (Array.isArray(f.ids)) f.ids = f.ids.filter((id) => !idSet.has(id));
    });

    if (!targetFolderId || targetFolderId === '__none__') {
      saveStore();
      notify(`已将 ${ids.length} 条移出文件夹`, 'info');
      renderModalContent(true);
      return;
    }

    const folder = pData.folders.find((f) => f.id === targetFolderId);
    if (!folder) return;
    if (!Array.isArray(folder.ids)) folder.ids = [];
    ids.forEach((id) => {
      if (!folder.ids.includes(id)) folder.ids.push(id);
    });
    saveStore();
    notify(`已将 ${ids.length} 条移入文件夹「${folder.name}」`, 'success');
    renderModalContent(true);
  }

  function batchQuickCreateFolder() {
    const ids = Array.from(state.batchSelectedIds);
    if (ids.length === 0) {
      notify('请先勾选至少一条提示词', 'warning');
      return;
    }
    const pData = getPresetStoreData(state.currentPreset);
    const cleanName = (state.batchNewFolderName || '').trim() || `分组 ${pData.folders.length + 1}`;
    const idSet = new Set(ids);

    pData.folders.forEach((f) => {
      if (Array.isArray(f.ids)) f.ids = f.ids.filter((id) => !idSet.has(id));
    });

    pData.folders.push({
      id: 'f_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      name: cleanName,
      exclusive: Boolean(state.batchNewFolderExclusive),
      ids,
      collapsed: true,
      muted: false,
      savedStates: {},
    });
    saveStore();
    state.batchSelectedIds.clear();
    state.batchNewFolderOpen = false;
    state.batchNewFolderName = '';
    state.batchNewFolderExclusive = false;
    notify(`已新建文件夹「${cleanName}」并放入 ${ids.length} 条`, 'success');
    renderModalContent(true);
  }

  function computeCurrentPresetAudit() {
    const empties = [];
    const contentMap = new Map();
    for (const p of state.prompts) {
      if (isPlaceholderPrompt(p)) continue;
      const norm = normalizeTextForCompare(p.content);
      if (!norm) {
        empties.push(p);
      } else {
        if (!contentMap.has(norm)) contentMap.set(norm, []);
        contentMap.get(norm).push(p);
      }
    }
    const dupGroups = Array.from(contentMap.values()).filter((grp) => grp.length > 1);
    return { empties, dupGroups };
  }

  // ===== 子预设方案管理（只控制条目开关，不碰采样参数） =====
  function createSnapshotSubPreset() {
    const pData = getPresetStoreData(state.currentPreset);
    const lockedSet = new Set(pData.lockedIds);
    const rules = {};
    for (const p of state.prompts) {
      const pid = getPromptId(p);
      rules[pid] = lockedSet.has(pid) ? 'keep' : p.enabled ? 'on' : 'off';
    }
    state.editingSubPreset = { id: uid(), name: `子方案 ${pData.subPresets.length + 1}`, rules, isNew: true };
    state.subEntrySearch = '';
    renderModalContent(false);
  }

  function startNewEmptySubPreset() {
    const pData = getPresetStoreData(state.currentPreset);
    state.editingSubPreset = { id: uid(), name: `子方案 ${pData.subPresets.length + 1}`, rules: {}, isNew: true };
    state.subEntrySearch = '';
    renderModalContent(false);
  }

  function startEditSubPreset(subId) {
    const pData = getPresetStoreData(state.currentPreset);
    const found = pData.subPresets.find((s) => s.id === subId);
    if (!found) return;
    state.editingSubPreset = { id: found.id, name: found.name, rules: { ...(found.rules || {}) }, isNew: false };
    state.subEntrySearch = '';
    renderModalContent(false);
  }

  function saveEditingSubPreset() {
    const draft = state.editingSubPreset;
    if (!draft) return;
    const cleanName = (draft.name || '').trim() || '未命名子方案';
    const pData = getPresetStoreData(state.currentPreset);
    if (draft.isNew) {
      pData.subPresets.push({ id: draft.id, name: cleanName, rules: draft.rules });
    } else {
      const idx = pData.subPresets.findIndex((s) => s.id === draft.id);
      if (idx >= 0) pData.subPresets[idx] = { ...pData.subPresets[idx], id: draft.id, name: cleanName, rules: draft.rules };
    }
    saveStore();
    state.editingSubPreset = null;
    notify(`子方案「${cleanName}」已保存`, 'success');
    renderModalContent(true);
  }

  function moveSubPreset(subId, direction) {
    const pData = getPresetStoreData(state.currentPreset);
    const idx = pData.subPresets.findIndex((s) => s.id === subId);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= pData.subPresets.length) return;
    const [item] = pData.subPresets.splice(idx, 1);
    pData.subPresets.splice(targetIdx, 0, item);
    saveStore();
    renderModalContent(true);
  }

  function overwriteSubPresetWithCurrent(subId) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const pData = getPresetStoreData(presetName);
    const sub = pData.subPresets.find((s) => s.id === subId);
    if (!sub) return;

    const lockedSet = new Set(pData.lockedIds);
    const rules = {};
    let onCnt = 0;
    let offCnt = 0;
    for (const p of state.prompts) {
      const pid = getPromptId(p);
      if (lockedSet.has(pid)) {
        rules[pid] = 'keep';
      } else if (p.enabled) {
        rules[pid] = 'on';
        onCnt++;
      } else {
        rules[pid] = 'off';
        offCnt++;
      }
    }

    if (
      !WIN.confirm(
        `确定用当前预设的条目开关覆盖子方案「${sub.name}」吗？\n（将保存：开 ${onCnt} 条 / 关 ${offCnt} 条；保留原 ID、顺序与所有绑定关系）`
      )
    ) {
      return;
    }

    sub.rules = rules;
    sub.updatedAt = Date.now();
    saveStore();
    notify(`已用当前条目开关覆盖子方案「${sub.name}」`, 'success');
    renderModalContent(true);
  }

  function deleteSubPreset(subId) {
    const pData = getPresetStoreData(state.currentPreset);
    pData.subPresets = pData.subPresets.filter((s) => s.id !== subId);
    saveStore();
    notify('子方案已删除', 'info');
    renderModalContent(true);
  }

  async function undoLastSubPreset() {
    const undo = state.lastSubPresetUndo;
    if (!undo || undo.presetName !== state.currentPreset) {
      notify('当前没有可撤销的子方案切换', 'info');
      return;
    }
    const presetName = undo.presetName;
    const pData = getPresetStoreData(presetName);
    let changedCount = 0;

    try {
      let finalList = [];
      await PR.updatePrompts(presetName, (list) => {
        finalList = list.map((p) => {
          const pid = getPromptId(p);
          if (!Object.prototype.hasOwnProperty.call(undo.enabledMap, pid)) return { ...p };
          const prevEnabled = Boolean(undo.enabledMap[pid]);
          if (Boolean(p.enabled) !== prevEnabled) changedCount++;
          return { ...p, enabled: prevEnabled };
        });
        return finalList;
      });

      syncFolderMutedAfterBulkChange(pData, finalList);
      state.lastSubPresetUndo = null;
      notify(`已撤销子方案「${undo.subName}」切换（恢复 ${changedCount} 条）`, 'success');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`撤销失败：${err.message}`, 'error');
    }
  }

  async function applySubPreset(subId) {
    const presetName = state.currentPreset;
    const pData = getPresetStoreData(presetName);
    const sub = pData.subPresets.find((s) => s.id === subId);
    if (!sub) return;

    const lockedSet = new Set(pData.lockedIds);
    const rules = sub.rules || {};
    const defaultUnknown = getSubPresetUnknownRule();
    let changedCount = 0;

    try {
      let finalList = [];
      let prevEnabledMap = {};
      await PR.updatePrompts(presetName, (list) => {
        prevEnabledMap = Object.fromEntries(list.map((p) => [getPromptId(p), Boolean(p.enabled)]));
        const nextList = list.map((p) => {
          const pid = getPromptId(p);
          const hasExplicit = Object.prototype.hasOwnProperty.call(rules, pid);
          if (!hasExplicit && lockedSet.has(pid)) return { ...p };
          const rule = hasExplicit ? rules[pid] : defaultUnknown;
          if (rule === 'keep') return { ...p };
          if (rule === 'off' && lockedSet.has(pid)) return { ...p };
          const nextEnabled = rule === 'on';
          if (Boolean(p.enabled) !== nextEnabled) changedCount++;
          return { ...p, enabled: nextEnabled };
        });

        for (const f of pData.folders || []) {
          if (!f.exclusive || !Array.isArray(f.ids) || f.ids.length === 0) continue;
          const idSet = new Set(f.ids);
          let keptOne = false;
          for (const p of nextList) {
            if (!idSet.has(getPromptId(p)) || !p.enabled) continue;
            if (!keptOne) keptOne = true;
            else {
              p.enabled = false;
              changedCount++;
            }
          }
        }
        finalList = nextList;
        return nextList;
      });

      syncFolderMutedAfterBulkChange(pData, finalList);
      state.lastSubPresetUndo = { presetName, subName: sub.name, enabledMap: prevEnabledMap };
      notify(`已应用「${sub.name}」，变更 ${changedCount} 条（未动采样参数）`, 'success');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`应用子方案失败：${err.message}`, 'error');
    }
  }

  async function saveInlinePreviewPrompt(promptId) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const orig = state.prompts.find((p) => getPromptId(p) === promptId);
    if (!orig) return;
    const dKey = `${presetName}:${promptId}`;
    const nextContent =
      dKey in state.inlinePreviewDrafts
        ? state.inlinePreviewDrafts[dKey]
        : state.unsavedDrafts[dKey]?.content ?? orig.content ?? '';
    state.lastSavedSnapshots[dKey] = { name: orig.name || '', content: orig.content || '' };
    try {
      await PR.updatePrompts(presetName, (list) =>
        list.map((p) => (getPromptId(p) === promptId ? { ...p, content: nextContent } : p))
      );
      delete state.inlinePreviewDrafts[dKey];
      delete state.unsavedDrafts[dKey];
      if (state.selectedPromptId === promptId) state.singleDraftContent = nextContent;
      state.prompts = await PR.getPrompts(presetName);
      notify('已保存条目修改', 'success');
      renderModalContent(true);
    } catch (err) {
      notify(`保存失败：${err.message}`, 'error');
    }
  }

  function runSafeReplace(text, findStr, replaceStr = '', opts = {}) {
    const src = String(text ?? '');
    const needle = String(findStr ?? '');
    if (!needle) return { text: src, count: 0 };
    const caseSensitive = Boolean(opts.caseSensitive);
    const hasMacroInFind = needle.includes('{{');
    const skipMacros = opts.skipMacros !== false && !hasMacroInFind;
    const wholeWord = opts.wholeWord !== false && !hasMacroInFind;
    const esc = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const flags = caseSensitive ? 'g' : 'gi';
    const startsWithWord = wholeWord && /^[A-Za-z0-9_]/.test(needle);
    const endsWithWord = wholeWord && /[A-Za-z0-9_]$/.test(needle);

    const processChunk = (chunk) => {
      if (!chunk) return { text: chunk, count: 0 };
      let count = 0;
      const re = new RegExp(`${esc}${endsWithWord ? '(?![A-Za-z0-9_])' : ''}`, flags);
      const out = chunk.replace(re, (m, offset) => {
        if (startsWithWord && offset > 0 && /[A-Za-z0-9_]/.test(chunk[offset - 1])) return m;
        count++;
        return replaceStr;
      });
      return { text: out, count };
    };

    if (!skipMacros) return processChunk(src);

    const parts = src.split(/(\{\{[^{}]*\}\})/g);
    let totalCount = 0;
    const rebuilt = parts
      .map((part, idx) => {
        if (idx % 2 === 1) return part; // 跳过已有宏 {{...}}
        const res = processChunk(part);
        totalCount += res.count;
        return res.text;
      })
      .join('');
    return { text: rebuilt, count: totalCount };
  }

  function countSingleFindMatches(content, needle, caseSensitive, skipMacros = state.singleSkipMacros, wholeWord = state.singleWholeWord) {
    if (!needle) return 0;
    return runSafeReplace(content, needle, '', { caseSensitive, skipMacros, wholeWord }).count;
  }

  function runSinglePromptReplace() {
    const needle = state.singleFindText;
    if (!needle) {
      notify('请先输入要查找的内容', 'warning');
      return;
    }
    const currentText = String(state.singleDraftContent || '');
    const res = runSafeReplace(currentText, needle, state.singleReplaceText || '', {
      caseSensitive: state.singleFindCase,
      skipMacros: state.singleSkipMacros,
      wholeWord: state.singleWholeWord,
    });
    if (res.count === 0) {
      notify('当前条目未找到匹配内容', 'warning');
      return;
    }
    state.singleDraftContent = res.text;
    if (state.currentPreset && state.selectedPromptId) {
      const dKey = `${state.currentPreset}:${state.selectedPromptId}`;
      state.unsavedDrafts[dKey] = { name: state.singleDraftName, content: state.singleDraftContent };
      if (state.expandedPreviewIds.has(state.selectedPromptId)) {
        state.inlinePreviewDrafts[dKey] = state.singleDraftContent;
      }
    }
    notify(`已在本条替换 ${res.count} 处，记得点「保存覆盖」生效`, 'success');
    renderModalContent(true);
  }

  async function saveSinglePrompt() {
    const presetName = state.currentPreset;
    const targetId = state.selectedPromptId;
    if (!presetName || !targetId) return;
    const key = `${presetName}:${targetId}`;
    const prev = state.prompts.find((p) => getPromptId(p) === targetId);
    if (prev) {
      state.lastSavedSnapshots[key] = { name: prev.name || '', content: prev.content || '' };
    }
    try {
      await PR.updatePrompts(presetName, (list) =>
        list.map((p) =>
          getPromptId(p) === targetId
            ? { ...p, name: state.singleDraftName, content: state.singleDraftContent }
            : p
        )
      );
      delete state.unsavedDrafts[key];
      delete state.inlinePreviewDrafts[key];
      notify('条目内容已保存（已保留上一版快照可撤回）', 'success');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`保存失败：${err.message}`, 'error');
    }
  }

  function undoSinglePrompt() {
    const key = `${state.currentPreset}:${state.selectedPromptId}`;
    const snap = state.lastSavedSnapshots[key];
    if (!snap) {
      notify('暂无可撤回的上一版快照', 'warning');
      return;
    }
    if (!WIN.confirm('确定将编辑框恢复为上一次保存前的内容吗？（恢复后点「保存覆盖」即写入预设）')) return;
    state.singleDraftName = snap.name;
    state.singleDraftContent = snap.content;
    state.unsavedDrafts[key] = { name: snap.name, content: snap.content };
    notify('已恢复上一版内容，记得点「保存覆盖」写入', 'info');
    renderModalContent(true);
  }

  function applyTextareaInsertion(ta, targetId, insertText, cursorOffset) {
    const start = Number.isFinite(ta.selectionStart) ? ta.selectionStart : ta.value.length;
    const end = Number.isFinite(ta.selectionEnd) ? ta.selectionEnd : ta.value.length;
    const prevScrollTop = ta.scrollTop;
    const val = ta.value;
    ta.value = val.slice(0, start) + insertText + val.slice(end);
    if (targetId === 'nnpr-new-prompt-content') {
      if (state.creatingPrompt) state.creatingPrompt.content = ta.value;
    } else {
      state.singleDraftContent = ta.value;
      if (state.currentPreset && state.selectedPromptId) {
        const dKey = `${state.currentPreset}:${state.selectedPromptId}`;
        state.unsavedDrafts[dKey] = { name: state.singleDraftName, content: state.singleDraftContent };
      }
      const tokEl = DOC.getElementById('nnpr-single-token-info');
      if (tokEl) {
        tokEl.textContent = `约 ${ta.value.length} 字 / ~${estimateTokens(ta.value)} tokens`;
      }
    }
    const nextPos = start + cursorOffset;
    const restoreCaret = () => {
      try {
        ta.focus({ preventScroll: true });
      } catch {
        ta.focus();
      }
      try {
        ta.setSelectionRange(nextPos, nextPos);
      } catch { /* ignore */ }
      ta.scrollTop = prevScrollTop;
    };
    restoreCaret();
    if (typeof WIN.requestAnimationFrame === 'function') {
      WIN.requestAnimationFrame(restoreCaret);
    }
  }

  function insertSnippet(snippetType, targetId = 'nnpr-single-textarea') {
    const ta = DOC.getElementById(targetId || 'nnpr-single-textarea');
    if (!ta) return;
    const start = Number.isFinite(ta.selectionStart) ? ta.selectionStart : ta.value.length;
    const end = Number.isFinite(ta.selectionEnd) ? ta.selectionEnd : ta.value.length;
    const selected = ta.value.slice(start, end);

    const pairs = {
      bold: ['**', '**'],
      italic: ['*', '*'],
      angle: ['<', '>'],
      quote: ['"', '"'],
      bracket: ['[', ']'],
      brace: ['{{', '}}'],
      icode: ['`', '`'],
    };
    const plains = {
      dash: '- ',
      h1: '# ',
      h2: '## ',
      h3: '### ',
      user: '{{user}}',
      char: '{{char}}',
      hr: '\n---\n',
    };

    let insertText = '';
    let cursorOffset = 0;
    if (snippetType === 'tagend') {
      insertText = selected ? `</${selected}>` : '</>';
      cursorOffset = selected ? insertText.length : 2;
    } else if (snippetType === 'tagpair') {
      insertText = selected ? `<${selected}></${selected}>` : '<></>';
      cursorOffset = selected ? selected.length + 2 : 2;
    } else if (pairs[snippetType]) {
      const [pre, suf] = pairs[snippetType];
      insertText = `${pre}${selected}${suf}`;
      cursorOffset = selected ? insertText.length : pre.length;
    } else if (plains[snippetType]) {
      insertText = plains[snippetType];
      cursorOffset = insertText.length;
    } else {
      return;
    }

    applyTextareaInsertion(ta, targetId, insertText, cursorOffset);
  }

  function insertCustomSnippetById(snippetId, targetId = 'nnpr-single-textarea') {
    const ta = DOC.getElementById(targetId || 'nnpr-single-textarea');
    if (!ta) return;
    const found = getSharedSnippets().find((x) => x.id === snippetId);
    if (!found) return;
    const raw = String(found.text || '');
    const markerIdx = raw.indexOf('$|');
    const insertText = markerIdx >= 0 ? raw.slice(0, markerIdx) + raw.slice(markerIdx + 2) : raw;
    const cursorOffset = markerIdx >= 0 ? markerIdx : insertText.length;
    applyTextareaInsertion(ta, targetId, insertText, cursorOffset);
  }

  function getBatchScopeIdSet() {
    const sc = String(state.batchScope || 'all');
    if (sc.startsWith('bb:')) {
      const gid = sc.slice(3);
      const info = detectBaiBaiPresetGroups(state.currentPreset, state.prompts);
      const g = info.groups.find((x) => x.id === gid);
      return new Set(g?.promptIds || []);
    }
    if (sc.startsWith('fd:')) {
      const fid = sc.slice(3);
      const pData = getPresetStoreData(state.currentPreset);
      const f = (pData.folders || []).find((x) => x.id === fid);
      return new Set(f?.ids || []);
    }
    return null;
  }

  function computeBatchMatches() {
    const findStr = state.batchFind;
    if (!findStr) {
      notify('请先输入查找内容', 'warning');
      return;
    }
    const opts = {
      caseSensitive: state.batchCaseSensitive,
      skipMacros: state.batchSkipMacros,
      wholeWord: state.batchWholeWord,
    };
    const scopeSet = getBatchScopeIdSet();
    const matched = [];
    let totalMatches = 0;

    for (const p of state.prompts) {
      const pid = getPromptId(p);
      if (state.batchScope === 'on' && !p.enabled) continue;
      if (state.batchScope === 'off' && p.enabled) continue;
      if (scopeSet && !scopeSet.has(pid)) continue;
      const cnt = runSafeReplace(p.content || '', findStr, '', opts).count;
      if (cnt > 0) {
        totalMatches += cnt;
        matched.push({ id: pid, name: p.name || pid, count: cnt });
      }
    }
    state.batchPreview = { totalMatches, entries: matched };
    state.batchReplaceSelectedIds = new Set(matched.map((x) => x.id));
    renderModalContent(true);
  }

  async function executeBatchReplace() {
    const findStr = state.batchFind;
    if (!findStr) return;
    const opts = {
      caseSensitive: state.batchCaseSensitive,
      skipMacros: state.batchSkipMacros,
      wholeWord: state.batchWholeWord,
    };
    const replacement = state.batchReplace;
    const scopeSet = getBatchScopeIdSet();
    const usePicked = state.batchPreview && state.batchReplaceSelectedIds instanceof Set;
    const undoSnap = [];
    let affected = 0;

    try {
      await PR.updatePrompts(state.currentPreset, (list) =>
        list.map((p) => {
          const pid = getPromptId(p);
          if (state.batchScope === 'on' && !p.enabled) return p;
          if (state.batchScope === 'off' && p.enabled) return p;
          if (scopeSet && !scopeSet.has(pid)) return p;
          if (usePicked && !state.batchReplaceSelectedIds.has(pid)) return p;
          const content = p.content || '';
          const res = runSafeReplace(content, findStr, replacement, opts);
          if (res.count === 0) return p;
          undoSnap.push({ id: pid, content });
          affected++;
          return { ...p, content: res.text };
        })
      );
      if (undoSnap.length > 0) {
        state.batchReplaceUndo = { preset: state.currentPreset, items: undoSnap, find: findStr, replace: replacement };
      }
      state.batchPreview = null;
      notify(`已替换 ${affected} 条提示词（支持一键撤回）`, 'success');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`替换失败：${err.message}`, 'error');
    }
  }

  function cycleTheme() {
    const idx = ALL_THEMES.indexOf(state.store.theme);
    state.store.theme = ALL_THEMES[(idx + 1) % ALL_THEMES.length];
    saveStore();
    pushAppearanceToShared(true);
    renderModalContent(true);
  }

  function getThemeIcon(t) {
    if (t === 'glass-ice') return '🧊';
    if (t === 'glass-ios26') return '🍏';
    if (t === 'light') return '☀️';
    if (t === 'dark') return '🌙';
    return '🫧';
  }

  function getThemeLabel(t) {
    if (t === 'glass-ice') return '🧊 淡蓝玻璃';
    if (t === 'glass-ios26') return '🍏 iOS26玻璃';
    if (t === 'light') return '☀️ 日间';
    if (t === 'dark') return '🌙 夜间';
    return '🫧 夜间玻璃';
  }

  function openSuitePlugin(target) {
    state.suiteMenuOpen = false;
    const map = {
      wb: { name: '宁宁世界书管理', fn: () => (typeof WIN.__NNWB_OPEN__ === 'function' ? WIN.__NNWB_OPEN__() : WIN.__NNWB_BRIDGE__?.open?.()) },
      ps: { name: '宁宁人设工坊', fn: () => (typeof WIN.__NNPS_OPEN__ === 'function' ? WIN.__NNPS_OPEN__() : WIN.__NNPS_BRIDGE__?.open?.()) },
      ch: { name: '宁宁聊天管家', fn: () => (typeof WIN.__NNCH_BRIDGE__?.open === 'function' ? WIN.__NNCH_BRIDGE__.open() : WIN.__NNCH_OPEN__?.()) },
      fb: { name: '宁宁无限流副本工坊', fn: () => (typeof WIN.__NNFB_OPEN__ === 'function' ? WIN.__NNFB_OPEN__() : WIN.__NNFB_BRIDGE__?.open?.()) },
    };
    const item = map[target];
    if (!item) return;
    try {
      const exists =
        (target === 'wb' && (typeof WIN.__NNWB_OPEN__ === 'function' || typeof WIN.__NNWB_BRIDGE__?.open === 'function')) ||
        (target === 'ps' && (typeof WIN.__NNPS_OPEN__ === 'function' || typeof WIN.__NNPS_BRIDGE__?.open === 'function')) ||
        (target === 'ch' && (typeof WIN.__NNCH_BRIDGE__?.open === 'function' || typeof WIN.__NNCH_OPEN__ === 'function')) ||
        (target === 'fb' && (typeof WIN.__NNFB_OPEN__ === 'function' || typeof WIN.__NNFB_BRIDGE__?.open === 'function'));
      if (!exists) {
        notify(`未检测到已启用的「${item.name}」，请确认该脚本已在酒馆助手中开启`, 'info');
        renderModalContent(true);
        return;
      }
      closeModal(false);
      setTimeout(() => {
        try {
          item.fn();
        } catch (err) {
          notify(`跳转「${item.name}」失败：${err?.message || '未知错误'}`, 'warning');
        }
      }, 40);
    } catch (err) {
      notify(`跳转失败：${err?.message || '未知错误'}`, 'warning');
    }
  }

  function applyImportedStore(rawText) {
    const parsed = JSON.parse(String(rawText || '{}'));
    if (!parsed || typeof parsed !== 'object') throw new Error('格式无效');
    const nextStore = normalizeStore(parsed);
    const hasRiskyStyle = Boolean((nextStore.customCss && nextStore.customCss.trim()) || (nextStore.customFontUrl && nextStore.customFontUrl.trim()));
    if (hasRiskyStyle) {
      const okCss = WIN.confirm('导入的备份包含自定义 CSS 或外链字体，仅建议信任来源的备份应用。\n\n点「确定」保留样式，点「取消」仅导入配置并跳过自定义 CSS/外链字体。');
      if (!okCss) {
        nextStore.customCss = state.store.customCss || '';
        nextStore.customFontUrl = state.store.customFontUrl || '';
      }
    }
    state.store = nextStore;
    saveStore();
    mountEntryButtons();
    state.showPasteImport = false;
    state.pasteImportText = '';
    if (parsed && parsed.aiApiConfig && typeof parsed.aiApiConfig === 'object') {
      const okApi = WIN.confirm('检测到此备份包含副 API 配置，是否覆盖本地副 API 列表？');
      if (okApi) {
        const cleanApis = Array.isArray(parsed.aiApiConfig.customApis)
          ? parsed.aiApiConfig.customApis
              .filter((x) => x && typeof x === 'object' && x.baseUrl && x.model)
              .map((x) => ({
                id: String(x.id || 'api_' + Date.now().toString(36)),
                name: String(x.name || x.model || '未命名副 API'),
                baseUrl: String(x.baseUrl || ''),
                apiKey: String(x.apiKey || ''),
                model: String(x.model || ''),
                temperature: x.temperature !== undefined ? String(x.temperature) : '0.7',
                maxTokens: x.maxTokens !== undefined ? String(x.maxTokens) : '4096',
                updatedAt: Number(x.updatedAt || Date.now()),
              }))
          : [];
        aiApiStore = {
          ...createDefaultAiApiStore(),
          apiMode: parsed.aiApiConfig.apiMode === 'custom' ? 'custom' : 'main',
          streamEnabled: parsed.aiApiConfig.streamEnabled !== false,
          autoRetryCount: Math.max(0, Math.min(2, Number(parsed.aiApiConfig.autoRetryCount ?? 2) || 0)),
          activeCustomApiId: String(parsed.aiApiConfig.activeCustomApiId || ''),
          customApis: cleanApis,
        };
        saveAiApiStore();
      }
    }
    notify('配置备份导入成功（已自动过滤任何非本插件字段）', 'success');
    renderModalContent(true);
  }

  function buildBackupPayloadWithOptInKeys() {
    const safeStore = buildSafeExportStore();
    if (state.includeApiKeyInBackup) {
      const ok = WIN.confirm(
        '🚨 强安全确认：此操作会导出你的明文 API Key！\n\n发给别人、截图或上传公开群/网盘都会导致额度被盗刷！仅限本人私密设备保存。\n\n确认继续导出含明文 Key 的私密备份吗？'
      );
      if (!ok) return null;
      return {
        _DANGER_WARNING: '🚨 本文件包含明文 API Key！绝不可发送给他人或上传任何公开平台！',
        _containsSensitiveApiKeys: true,
        ...safeStore,
        aiApiConfig: JSON.parse(JSON.stringify(aiApiStore)),
      };
    }
    return {
      _PRIVACY_NOTE: '仅含预设配置与分组（不含 API Key），分享前仍请确认无个人聊天绑定隐私',
      ...safeStore,
    };
  }

  function exportBackup() {
    const withKeys = Boolean(state.includeApiKeyInBackup);
    const payload = buildBackupPayloadWithOptInKeys();
    if (!payload) return;
    const jsonStr = JSON.stringify(payload, null, 2);
    const fileName = withKeys
      ? `nnpr-PRIVATE-含Key切勿外传-${new Date().toISOString().slice(0, 10)}.json`
      : `nnpr-backup-${new Date().toISOString().slice(0, 10)}.json`;
    try {
      const BlobCtor = WIN.Blob || Blob;
      const URLApi = WIN.URL || URL;
      const blob = new BlobCtor([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = URLApi.createObjectURL(blob);
      const a = DOC.createElement('a');
      a.href = url;
      a.download = fileName;
      a.rel = 'noopener';
      a.style.display = 'none';
      DOC.body.appendChild(a);
      a.click();
      setTimeout(() => {
        try {
          a.remove();
          URLApi.revokeObjectURL(url);
        } catch {
          // ignore
        }
      }, 15000);
      notify(
        withKeys
          ? '⚠️ 已导出含明文 API Key 的私密备份，切勿外传！已自动取消含 Key 勾选防误发。'
          : '已触发安全导出（仅含插件配置，绝不含 API Key）',
        withKeys ? 'warning' : 'info'
      );
    } catch (err) {
      notify(`下载触发失败：${err.message}，请改用「复制备份文本」`, 'warning');
    } finally {
      if (withKeys) {
        state.includeApiKeyInBackup = false;
        renderModalContent(true);
      }
    }
  }

  async function copyBackupText() {
    const withKeys = Boolean(state.includeApiKeyInBackup);
    const payload = buildBackupPayloadWithOptInKeys();
    if (!payload) return;
    const jsonStr = JSON.stringify(payload, null, 2);
    const ok = await copyTextToClipboard(jsonStr);
    notify(
      ok
        ? withKeys
          ? '⚠️ 已复制含明文 API Key 的私密备份，切勿发给他人！已自动取消含 Key 勾选。'
          : '已复制安全备份文本（仅含子方案与分组，无任何 Key）'
        : '复制失败，请检查剪贴板权限',
      ok ? (withKeys ? 'warning' : 'success') : 'error'
    );
    if (withKeys) {
      state.includeApiKeyInBackup = false;
      renderModalContent(true);
    }
  }

  function importBackup(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        applyImportedStore(reader.result);
      } catch (err) {
        notify(`导入失败：${err.message}`, 'error');
      }
    };
    reader.readAsText(file);
  }

  function importBackupFromText() {
    if (!state.pasteImportText.trim()) {
      notify('请先粘贴备份文本', 'warning');
      return;
    }
    try {
      applyImportedStore(state.pasteImportText);
    } catch (err) {
      notify(`导入失败，请确认粘贴的是完整 JSON：${err.message}`, 'error');
    }
  }

  function ensureModalShell() {
    let root = DOC.getElementById(ROOT_ID);
    if (root) return root;

    root = DOC.createElement('div');
    root.id = ROOT_ID;
    applyGlassCustomStyle(root);
    root.innerHTML = `
      <div class="nnpr-backdrop" id="nnpr-backdrop">
        <div class="nnpr-modal" role="dialog" aria-modal="true">
          <div class="nnpr-header" id="nnpr-header"></div>
          <div id="nnpr-tabs-wrap"></div>
          <div class="nnpr-body" id="nnpr-body"></div>
        </div>
      </div>
    `;
    (DOC.documentElement || DOC.body).appendChild(root);
    bindRootDelegatedEvents(root);
    if (typeof WIN.MutationObserver === 'function' && !root._nnSelectObs) {
      let obsTimer = null;
      const obs = new WIN.MutationObserver(() => {
        if (obsTimer) return;
        obsTimer = setTimeout(() => {
          obsTimer = null;
          upgradeAllSelects(root);
        }, 40);
      });
      obs.observe(root, { childList: true, subtree: true });
      root._nnSelectObs = obs;
    }
    return root;
  }

  function renderModalContent(preserveScroll = true) {
    if (!state.isOpen) return;
    const root = ensureModalShell();
    const modalEl = root.querySelector('.nnpr-modal');
    if (modalEl) modalEl.classList.toggle('expanded', Boolean(state.modalExpanded));
    applyGlassCustomStyle(root);

    const bodyEl = root.querySelector('#nnpr-body');
    const savedScroll = preserveScroll && bodyEl ? bodyEl.scrollTop : 0;
    const savedInnerScrolls = preserveScroll
      ? Array.from(root.querySelectorAll('.nnpr-copy-targets')).map((el) => el.scrollTop)
      : [];
    const savedKeyedScrolls = new Map();
    if (preserveScroll) {
      root.querySelectorAll('[data-scroll-key]').forEach((el) => {
        const k = el.getAttribute('data-scroll-key');
        if (k) savedKeyedScrolls.set(k, el.scrollTop);
      });
    }

    recordLastViewState();
    const headerTitle =
      state.view === 'home'
        ? `🧵 ${APP_NAME} <span class="nnpr-ver" data-action="open-changelog" title="点击查看更新日志">v${VERSION}</span>`
        : state.view === 'settings'
        ? '入口、毛玻璃与隐私设置'
        : state.view === 'cross'
        ? '🧵 跨预设缝合与批量'
        : escapeHtml(state.currentPreset || '预设详情');

    root.querySelector('#nnpr-header').innerHTML = `
      <div class="nnpr-header-left">
        ${
          state.view !== 'home'
            ? `<button type="button" class="nnpr-btn nnpr-btn-sm" data-action="back-home">← 主页</button>`
            : ''
        }
        <div class="nnpr-title">${headerTitle}</div>
      </div>
      <div class="nnpr-header-actions">
        ${getSharedUfoConfig().showHeaderUfoBtn !== false ? `<button type="button" class="nnpr-btn nnpr-btn-sm ${state.suiteMenuOpen ? 'nnpr-btn-primary' : ''}" data-action="toggle-suite-menu" title="快捷跳转宁宁全家桶">🛸</button>` : ''}
        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="toggle-expand" title="放大 / 还原视野">${
          state.modalExpanded ? '🗗' : '⛶'
        }</button>
        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cycle-theme" title="切换主题（当前：${getThemeLabel(
          state.store.theme
        )}）">${getThemeIcon(state.store.theme)}</button>
        ${
          state.view !== 'settings'
            ? `<button type="button" class="nnpr-btn nnpr-btn-sm" data-action="go-settings" title="设置">⚙</button>`
            : ''
        }
        <button type="button" class="nnpr-btn nnpr-btn-icon" data-action="close-modal" title="关闭">✕</button>
      </div>
      ${
        state.suiteMenuOpen
          ? `<div class="nnpr-suite-pop">
              <div class="nnpr-muted" style="font-size:11px; padding:2px 8px;">🛸 宁宁全家桶快捷跳转</div>
              <button type="button" data-action="suite-jump" data-target="wb"><span>📖 世界书管理</span><span class="nnpr-muted">→</span></button>
              <button type="button" data-action="suite-jump" data-target="ps"><span>🎭 人设工坊</span><span class="nnpr-muted">→</span></button>
              <button type="button" data-action="suite-jump" data-target="ch"><span>💬 聊天管家</span><span class="nnpr-muted">→</span></button>
              <button type="button" data-action="suite-jump" data-target="fb"><span>🌀 副本工坊</span><span class="nnpr-muted">→</span></button>
            </div>`
          : ''
      }
    `;

    root.querySelector('#nnpr-tabs-wrap').innerHTML = state.view === 'preset' ? renderPresetTabs() : '';

    bodyEl.innerHTML =
      state.view === 'home'
        ? renderHomeView()
        : state.view === 'settings'
        ? renderSettingsView()
        : state.view === 'cross'
        ? renderCrossView()
        : renderPresetView();

    bindDynamicInputEvents(root);
    upgradeAllSelects(root);
    const applyLockedScroll = (targetTop) => {
      if (!bodyEl || !bodyEl.isConnected) return;
      bodyEl.scrollTop = targetTop;
      if (preserveScroll && savedInnerScrolls.length > 0) {
        const nextInners = root.querySelectorAll('.nnpr-copy-targets');
        nextInners.forEach((el, idx) => {
          if (savedInnerScrolls[idx] != null) el.scrollTop = savedInnerScrolls[idx];
        });
      }
      if (preserveScroll && savedKeyedScrolls.size > 0) {
        root.querySelectorAll('[data-scroll-key]').forEach((el) => {
          const k = el.getAttribute('data-scroll-key');
          if (k && savedKeyedScrolls.has(k)) el.scrollTop = savedKeyedScrolls.get(k);
        });
      }
    };
    if (preserveScroll) {
      applyLockedScroll(savedScroll);
      if (typeof WIN.requestAnimationFrame === 'function') {
        WIN.requestAnimationFrame(() => {
          applyLockedScroll(savedScroll);
          WIN.requestAnimationFrame(() => applyLockedScroll(savedScroll));
        });
      }
      if (state.view === 'preset' && state.presetTab === 'prompts') {
        state.promptsScrollTop = savedScroll;
      }
    } else if (state.view === 'preset' && state.presetTab === 'prompts') {
      const targetTop = state.promptsScrollTop || 0;
      applyLockedScroll(targetTop);
      if (targetTop > 0 && typeof WIN.requestAnimationFrame === 'function') {
        WIN.requestAnimationFrame(() => applyLockedScroll(targetTop));
      }
    } else {
      bodyEl.scrollTop = 0;
    }
  }


  // ===== 预设正则操作（开关 / 新建 / 编辑 / 排序 / 复制到其他预设或全局 / 批量） =====
  function getOrCreateRegexDraft(rx) {
    const rid = getRegexId(rx);
    const key = `${state.currentPreset}:${rid}`;
    if (!state.regexDrafts[key]) {
      const src = getRegexSource(rx);
      const dst = getRegexDestination(rx);
      state.regexDrafts[key] = {
        script_name: getRegexName(rx),
        find_regex: getRegexFind(rx),
        replace_string: getRegexReplace(rx),
        user_input: src.user_input,
        ai_output: src.ai_output,
        slash_command: src.slash_command,
        world_info: src.world_info,
        display: dst.display,
        prompt: dst.prompt,
        run_on_edit: Boolean(rx.run_on_edit ?? rx.runOnEdit),
        min_depth: rx.min_depth ?? rx.minDepth ?? '',
        max_depth: rx.max_depth ?? rx.maxDepth ?? '',
      };
    }
    return state.regexDrafts[key];
  }

  async function toggleRegexEnabled(regexId) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const local = state.regexes.find((r) => getRegexId(r) === regexId);
    const nextEnabled = local ? !isRegexEnabled(local) : true;
    if (local) {
      local.enabled = nextEnabled;
      if ('disabled' in local) local.disabled = !nextEnabled;
    }
    renderModalContent(true);
    try {
      await RX.updateRegexes(presetName, (list) =>
        list.map((r) => {
          if (getRegexId(r) !== regexId) return r;
          const next = { ...r, enabled: nextEnabled };
          if ('disabled' in next) next.disabled = !nextEnabled;
          return next;
        })
      );
    } catch (err) {
      notify(`切换正则失败：${err.message}`, 'error');
      await refreshCurrentPreset(true);
    }
  }

  function startNewRegex() {
    state.regexCopyPanelId = null;
    state.creatingRegex = {
      script_name: '',
      find_regex: '',
      replace_string: '',
      user_input: false,
      ai_output: true,
      slash_command: false,
      world_info: false,
      display: true,
      prompt: false,
      run_on_edit: true,
      min_depth: '',
      max_depth: '',
    };
    renderModalContent(false);
  }

  function applyNewRegexTemplate(tpl) {
    if (!state.creatingRegex) return;
    if (tpl === 'hide_tag') {
      state.creatingRegex.script_name = '隐藏思维链/标签';
      state.creatingRegex.find_regex = '/<think>[\\s\\S]*?<\\/think>/gi';
      state.creatingRegex.replace_string = '';
      state.creatingRegex.ai_output = true;
      state.creatingRegex.display = true;
      state.creatingRegex.prompt = false;
    } else if (tpl === 'clean_prompt') {
      state.creatingRegex.script_name = '发送前清理标签';
      state.creatingRegex.find_regex = '/<status>[\\s\\S]*?<\\/status>/gi';
      state.creatingRegex.replace_string = '';
      state.creatingRegex.ai_output = true;
      state.creatingRegex.display = false;
      state.creatingRegex.prompt = true;
    } else if (tpl === 'blank') {
      state.creatingRegex.script_name = '';
      state.creatingRegex.find_regex = '';
      state.creatingRegex.replace_string = '';
    }
    renderModalContent(true);
  }

  function buildRegexObjectFromDraft(draft, baseObj = null, existingList = []) {
    const minD = String(draft.min_depth ?? '').trim() === '' ? null : parseInt(draft.min_depth, 10);
    const maxD = String(draft.max_depth ?? '').trim() === '' ? null : parseInt(draft.max_depth, 10);
    const placement = [];
    if (draft.user_input) placement.push(1);
    if (draft.ai_output) placement.push(2);
    if (draft.slash_command) placement.push(3);
    if (draft.world_info) placement.push(5);

    const out = baseObj ? JSON.parse(JSON.stringify(baseObj)) : { id: genUniqueRegexId(existingList), enabled: true };
    out.script_name = (draft.script_name || '').trim() || '未命名正则';
    out.find_regex = draft.find_regex || '';
    out.replace_string = draft.replace_string || '';
    out.source = {
      user_input: Boolean(draft.user_input),
      ai_output: Boolean(draft.ai_output),
      slash_command: Boolean(draft.slash_command),
      world_info: Boolean(draft.world_info),
    };
    out.destination = {
      display: Boolean(draft.display),
      prompt: Boolean(draft.prompt),
    };
    out.run_on_edit = Boolean(draft.run_on_edit);
    out.min_depth = Number.isFinite(minD) ? minD : null;
    out.max_depth = Number.isFinite(maxD) ? maxD : null;
    if (!Array.isArray(out.trim_strings)) out.trim_strings = [];

    // 同步兼容原生字段（若原对象存在则一并更新）
    if ('scriptName' in out) out.scriptName = out.script_name;
    if ('findRegex' in out) out.findRegex = out.find_regex;
    if ('replaceString' in out) out.replaceString = out.replace_string;
    if ('placement' in out) out.placement = placement;
    if ('markdownOnly' in out) out.markdownOnly = out.destination.display;
    if ('promptOnly' in out) out.promptOnly = out.destination.prompt;
    if ('runOnEdit' in out) out.runOnEdit = out.run_on_edit;
    if ('minDepth' in out) out.minDepth = out.min_depth;
    if ('maxDepth' in out) out.maxDepth = out.max_depth;
    return out;
  }

  async function submitNewRegex() {
    const presetName = state.currentPreset;
    const draft = state.creatingRegex;
    if (!presetName || !draft) return;
    if (!(draft.script_name || '').trim() && !(draft.find_regex || '').trim()) {
      notify('请至少填写正则名称或查找正则表达式', 'warning');
      return;
    }
    try {
      await RX.updateRegexes(presetName, (list) => {
        const copy = list.slice();
        copy.push(buildRegexObjectFromDraft(draft, null, copy));
        return copy;
      });
      state.creatingRegex = null;
      notify(`已新建预设正则「${(draft.script_name || '').trim() || '未命名正则'}」`, 'success');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`新建正则失败：${err.message}`, 'error');
    }
  }

  async function saveRegexDraft(regexId) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const key = `${presetName}:${regexId}`;
    const draft = state.regexDrafts[key];
    if (!draft) return;
    try {
      await RX.updateRegexes(presetName, (list) =>
        list.map((r) => (getRegexId(r) === regexId ? buildRegexObjectFromDraft(draft, r, list) : r))
      );
      delete state.regexDrafts[key];
      notify(`正则「${(draft.script_name || '').trim() || '未命名正则'}」已保存`, 'success');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`保存正则失败：${err.message}`, 'error');
    }
  }

  async function moveRegex(regexId, direction) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    try {
      await RX.updateRegexes(presetName, (list) => {
        const idx = list.findIndex((r) => getRegexId(r) === regexId);
        const targetIdx = idx + direction;
        if (idx < 0 || targetIdx < 0 || targetIdx >= list.length) return list;
        const copy = list.slice();
        const [item] = copy.splice(idx, 1);
        copy.splice(targetIdx, 0, item);
        return copy;
      });
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`移动正则失败：${err.message}`, 'error');
    }
  }

  async function moveRegexToEdge(regexId, edge) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    try {
      await RX.updateRegexes(presetName, (list) => {
        const idx = list.findIndex((r) => getRegexId(r) === regexId);
        if (idx < 0) return list;
        const copy = list.slice();
        const [item] = copy.splice(idx, 1);
        if (edge === 'top') copy.unshift(item);
        else copy.push(item);
        return copy;
      });
      notify(edge === 'top' ? '已置顶正则' : '已置底正则', 'success');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`操作失败：${err.message}`, 'error');
    }
  }

  async function duplicateRegexBelow(regexId) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    try {
      await RX.updateRegexes(presetName, (list) => {
        const idx = list.findIndex((r) => getRegexId(r) === regexId);
        if (idx < 0) return list;
        const copy = list.slice();
        copy.splice(idx + 1, 0, cloneRegexForTarget(copy[idx], copy, ' (副本)'));
        return copy;
      });
      state.regexCopyPanelId = null;
      notify('已复制正则到下方', 'success');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`复制正则失败：${err.message}`, 'error');
    }
  }

  async function copyRegexToTargetPresets(regexId) {
    const rx = state.regexes.find((r) => getRegexId(r) === regexId);
    const targets = Array.from(state.regexCopyTargets);
    if (!rx || targets.length === 0) {
      notify('请先勾选至少一个目标预设（或全局正则）', 'warning');
      return;
    }
    let okCount = 0;
    for (const target of targets) {
      try {
        if (target === '__GLOBAL_REGEX__') {
          await RX.appendToGlobal([rx]);
        } else {
          await RX.updateRegexes(target, (list) => {
            const copy = list.slice();
            copy.push(cloneRegexForTarget(rx, copy, target === state.currentPreset ? ' (副本)' : ''));
            return copy;
          });
        }
        okCount++;
      } catch (err) {
        console.error(`[NNPR] 复制正则到 ${target} 失败:`, err);
      }
    }
    state.regexCopyPanelId = null;
    state.regexCopyTargets.clear();
    state.regexCopyTargetSearch = '';
    notify(`已成功复制正则到 ${okCount} 个目标`, 'success');
    await refreshCurrentPreset(true);
  }

  async function copyRegexAsPlainText(regexId) {
    const rx = state.regexes.find((r) => getRegexId(r) === regexId);
    if (!rx) return;
    const text = `【正则】${getRegexName(rx)}\n查找：${getRegexFind(rx)}\n替换：${getRegexReplace(rx)}`;
    const ok = await copyTextToClipboard(text);
    notify(ok ? '已复制正则内容到剪贴板' : '复制失败', ok ? 'success' : 'error');
  }

  async function deleteSingleRegex(regexId) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const target = state.regexes.find((r) => getRegexId(r) === regexId);
    if (!target) return;
    const label = getRegexName(target);
    if (!WIN.confirm(`确定要永久删除预设正则「${label}」吗？删除后无法恢复。`)) return;
    try {
      await RX.updateRegexes(presetName, (list) => list.filter((r) => getRegexId(r) !== regexId));
      state.expandedRegexIds.delete(regexId);
      delete state.regexDrafts[`${presetName}:${regexId}`];
      state.regexBatchSelectedIds.delete(regexId);
      if (state.regexCopyPanelId === regexId) state.regexCopyPanelId = null;
      notify(`已删除正则「${label}」`, 'info');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`删除正则失败：${err.message}`, 'error');
    }
  }

  async function batchModifyRegexes(mode) {
    const presetName = state.currentPreset;
    const ids = new Set(state.regexBatchSelectedIds);
    if (!presetName || ids.size === 0) {
      notify('请先勾选至少一条正则', 'warning');
      return;
    }
    const nextOn = mode === 'on';
    try {
      await RX.updateRegexes(presetName, (list) =>
        list.map((r) => {
          if (!ids.has(getRegexId(r))) return r;
          const next = { ...r, enabled: nextOn };
          if ('disabled' in next) next.disabled = !nextOn;
          return next;
        })
      );
      notify(`已批量${nextOn ? '开启' : '关闭'} ${ids.size} 条正则`, 'success');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`批量操作失败：${err.message}`, 'error');
    }
  }

  async function batchDeleteRegexes() {
    const presetName = state.currentPreset;
    const ids = new Set(state.regexBatchSelectedIds);
    if (!presetName || ids.size === 0) return;
    if (!WIN.confirm(`确定要永久删除选中的 ${ids.size} 条预设正则吗？`)) return;
    try {
      await RX.updateRegexes(presetName, (list) => list.filter((r) => !ids.has(getRegexId(r))));
      state.regexBatchSelectedIds.clear();
      notify(`已批量删除 ${ids.size} 条正则`, 'info');
      await refreshCurrentPreset(true);
    } catch (err) {
      notify(`批量删除失败：${err.message}`, 'error');
    }
  }

  async function batchCopyRegexesToPresets() {
    const selected = state.regexes.filter((r) => state.regexBatchSelectedIds.has(getRegexId(r)));
    const targets = Array.from(state.regexBatchCopyTargets);
    if (selected.length === 0 || targets.length === 0) {
      notify('请先勾选正则与目标预设', 'warning');
      return;
    }
    let okCount = 0;
    for (const target of targets) {
      try {
        if (target === '__GLOBAL_REGEX__') {
          await RX.appendToGlobal(selected);
        } else {
          await RX.updateRegexes(target, (list) => {
            const copy = list.slice();
            for (const rx of selected) {
              copy.push(cloneRegexForTarget(rx, copy, target === state.currentPreset ? ' (副本)' : ''));
            }
            return copy;
          });
        }
        okCount++;
      } catch (err) {
        console.error(`[NNPR] 批量复制正则到 ${target} 失败:`, err);
      }
    }
    state.regexBatchCopyOpen = false;
    state.regexBatchCopyTargets.clear();
    state.regexBatchCopySearch = '';
    notify(`已将 ${selected.length} 条正则复制到 ${okCount} 个目标`, 'success');
    await refreshCurrentPreset(true);
  }

  function renderHomeView() {
    const q = state.homeSearch.trim().toLowerCase();
    const hasSearch = q.length > 0;

    const renderRow = (name, favIdx = -1, favTotal = 0) => {
      const isLoaded = name === state.loadedPresetName;
      const subCount = (state.store.presets[name]?.subPresets || []).length;
      return `
        <div class="nnpr-row-wrap">
          <div class="nnpr-row">
            <div class="nnpr-row-main">
              <span class="nnpr-item-name" data-action="open-preset" data-preset="${escapeHtml(name)}">${escapeHtml(
        name
      )}</span>
              ${isLoaded ? `<span class="nnpr-badge nnpr-badge-green">当前使用</span>` : ''}
              ${subCount > 0 ? `<span class="nnpr-badge nnpr-badge-muted">${subCount}子方案</span>` : ''}
            </div>
            <div class="nnpr-row-actions">
              ${
                favIdx >= 0
                  ? `<button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="move-fav-up" data-preset="${escapeHtml(
                      name
                    )}" ${favIdx === 0 ? 'disabled' : ''} title="收藏上移">↑</button>
                     <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="move-fav-down" data-preset="${escapeHtml(
                       name
                     )}" ${favIdx >= favTotal - 1 ? 'disabled' : ''} title="收藏下移">↓</button>`
                  : ''
              }
              <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="toggle-fav" data-preset="${escapeHtml(
                name
              )}" title="${isFavoritePreset(name) ? '取消收藏' : '加入常用收藏'}">${
                isFavoritePreset(name) ? '⭐' : '☆'
              }</button>
              ${
                !isLoaded
                  ? `<button type="button" class="nnpr-btn nnpr-btn-sm" data-action="load-preset" data-preset="${escapeHtml(
                      name
                    )}">启用</button>`
                  : ''
              }
              <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="open-preset" data-preset="${escapeHtml(
                name
              )}">管理</button>
            </div>
          </div>
        </div>
      `;
    };

    if (hasSearch) {
      const matched = state.allNames.filter((n) => n.toLowerCase().includes(q));
      const shown = matched.slice(0, state.allPresetsLimit);
      return `
        <div class="nnpr-toolbar">
          <input type="text" class="nnpr-input" id="nnpr-home-search" placeholder="输入预设名称搜索..." value="${escapeHtml(
            state.homeSearch
          )}" style="flex:1;" />
          <button type="button" class="nnpr-btn" data-action="clear-home-search">清空</button>
        </div>
        <div class="nnpr-section">
          <div class="nnpr-section-head" style="cursor:default;">
            <span>🔍 搜索结果（${matched.length}）</span>
          </div>
          <div class="nnpr-section-list">
            ${
              shown.length === 0
                ? `<div class="nnpr-empty">没有找到匹配的预设</div>`
                : shown.map((n) => renderRow(n)).join('')
            }
          </div>
        </div>
        ${
          matched.length > shown.length
            ? `<button type="button" class="nnpr-btn" style="width:100%;" data-action="load-more-presets">加载更多（剩余 ${
                matched.length - shown.length
              } 个）</button>`
            : ''
        }
      `;
    }

    const favList = (state.store.favorites || []).filter((n) => state.allNames.includes(n));
    const renderCollapsible = (secKey, title, count, bodyHtml) => {
      const collapsed = state.homeCollapsed[secKey];
      return `
        <div class="nnpr-section">
          <div class="nnpr-section-head" data-action="toggle-home-sec" data-sec="${secKey}">
            <span>${collapsed ? '▸' : '▾'} ${title}（${count}）</span>
            <span class="nnpr-muted" style="font-weight:400;">${collapsed ? '展开' : '收起'}</span>
          </div>
          ${collapsed ? '' : `<div class="nnpr-section-list">${bodyHtml}</div>`}
        </div>
      `;
    };

    const shownAll = !state.homeCollapsed.all ? state.allNames.slice(0, state.allPresetsLimit) : [];

    return `
      <div class="nnpr-toolbar">
        <input type="text" class="nnpr-input" id="nnpr-home-search" placeholder="搜索预设名（共 ${
          state.allNames.length
        } 个）..." value="" style="flex:1;" />
        <button type="button" class="nnpr-btn nnpr-btn-primary" data-action="go-cross">🧵 跨预设缝合</button>
        <button type="button" class="nnpr-btn" data-action="home-refresh">刷新</button>
      </div>

      ${renderCollapsible(
        'current',
        '✨ 当前使用中的预设',
        state.loadedPresetName ? 1 : 0,
        state.loadedPresetName
          ? renderRow(state.loadedPresetName)
          : `<div class="nnpr-empty">未检测到当前加载的预设</div>`
      )}

      ${renderCollapsible(
        'favorites',
        '💖 常用收藏预设',
        favList.length,
        favList.length === 0
          ? `<div class="nnpr-empty">点任意预设右侧的 ☆ 即可加入常用收藏</div>`
          : favList.map((n, idx) => renderRow(n, idx, favList.length)).join('')
      )}

      ${renderCollapsible(
        'all',
        '📚 全部预设',
        state.allNames.length,
        shownAll.length === 0
          ? `<div class="nnpr-empty">暂无预设</div>`
          : shownAll.map((n) => renderRow(n)).join('')
      )}

      ${
        !state.homeCollapsed.all && state.allNames.length > shownAll.length
          ? `<button type="button" class="nnpr-btn" style="width:100%;" data-action="load-more-presets">加载更多（剩余 ${
              state.allNames.length - shownAll.length
            } 个）</button>`
          : ''
      }
    `;
  }

  function renderPresetTabs() {
    return `
      <div class="nnpr-tabs">
        <button type="button" class="nnpr-tab ${state.presetTab === 'subpresets' ? 'active' : ''}" data-action="preset-tab" data-tab="subpresets">绑定子预设</button>
        <button type="button" class="nnpr-tab ${state.presetTab === 'prompts' ? 'active' : ''}" data-action="preset-tab" data-tab="prompts">条目与分组 (${state.prompts.length})</button>
        <button type="button" class="nnpr-tab ${state.presetTab === 'regexes' ? 'active' : ''}" data-action="preset-tab" data-tab="regexes">预设正则 (${state.regexes.length})</button>
        <button type="button" class="nnpr-tab ${state.presetTab === 'replace' ? 'active' : ''}" data-action="preset-tab" data-tab="replace">编辑与快替</button>
        <button type="button" class="nnpr-tab ${state.presetTab === 'ai' ? 'active' : ''}" data-action="preset-tab" data-tab="ai">✨ AI 改写</button>
      </div>
    `;
  }

  function renderPresetView() {
    if (state.loading) return `<div class="nnpr-empty">正在读取预设条目与正则...</div>`;
    if (state.presetTab === 'subpresets') return renderSubPresetsTab();
    if (state.presetTab === 'prompts') return renderPromptsTab();
    if (state.presetTab === 'regexes') return renderRegexesTab();
    if (state.presetTab === 'ai') return renderAiStudioTab();
    return renderReplaceTab();
  }

  function isSubCurrentlyMasked(sub) {
    const mode = state.store.presetMaskMode || 'none';
    if (mode !== 'none') return !state.revealedSubIds.has(sub.id);
    return Boolean(sub.masked);
  }

  function renderMaskedSubName(sub, idx) {
    const rawName = String(sub?.name || '未命名子方案');
    const mode = state.store.presetMaskMode || 'none';
    const masked = isSubCurrentlyMasked(sub);
    if (!masked) return escapeHtml(rawName);
    const effMode = mode !== 'none' ? mode : 'blur';
    if (effMode === 'blur') return `<span class="nnpr-mask-blur">${escapeHtml(rawName)}</span>`;
    if (effMode === 'first') {
      const chars = Array.from(rawName.trim());
      if (chars.length <= 1) return escapeHtml('•••');
      const stars = '*'.repeat(Math.min(5, Math.max(2, chars.length - 1)));
      return `${escapeHtml(chars[0])}${stars}`;
    }
    return idx >= 0 ? `🔒 隐私方案 #${idx + 1}` : '🔒 ••••••';
  }

  function renderBindLabelHtml(bind, subs) {
    if (!bind) return '';
    if (bind.subId) {
      const sIdx = subs.findIndex((s) => s.id === bind.subId);
      if (sIdx >= 0) {
        const subHtml = `子方案：${renderMaskedSubName(subs[sIdx], sIdx)}`;
        return bind.label && bind.label !== subs[sIdx].name ? `${escapeHtml(bind.label)}（${subHtml}）` : subHtml;
      }
    }
    return escapeHtml(bind.label || '已保存');
  }

  function renameScopeBinding(scopeType) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const info = getCurrentChatContextInfo();
    const key = scopeType === 'chat' ? info.chatKey : info.charKey;
    if (!key) return;
    const pData = getPresetStoreData(presetName);
    const map = scopeType === 'chat' ? pData.chatBindings : pData.charBindings;
    const bind = map?.[key];
    if (!bind) return;
    const next = WIN.prompt('输入新的绑定备注名：', bind.label || '');
    if (next === null) return;
    const clean = next.trim();
    if (!clean) {
      notify('备注名不能为空', 'warning');
      return;
    }
    bind.label = clean;
    bind.updatedAt = Date.now();
    saveStore();
    notify(`已更新备注名为「${clean}」`, 'success');
    renderModalContent(true);
  }

  function openScopeBindingViewModal(scopeType) {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const info = getCurrentChatContextInfo();
    const key = scopeType === 'chat' ? info.chatKey : info.charKey;
    if (!key) return;
    const pData = getPresetStoreData(presetName);
    const map = scopeType === 'chat' ? pData.chatBindings : pData.charBindings;
    const bind = map?.[key];
    if (!bind) return;
    const subs = pData.subPresets || [];
    const boundSub = bind.subId ? subs.find((s) => s.id === bind.subId) : null;
    let enabledSet = new Set();
    if (boundSub && boundSub.rules && typeof boundSub.rules === 'object') {
      for (const [pid, rule] of Object.entries(boundSub.rules)) {
        if (rule === 'on') enabledSet.add(String(pid));
      }
    } else if (boundSub && boundSub.states && typeof boundSub.states === 'object') {
      for (const [pid, on] of Object.entries(boundSub.states)) {
        if (on) enabledSet.add(String(pid));
      }
    } else if (Array.isArray(bind.enabledIds)) {
      enabledSet = new Set(bind.enabledIds.map(String));
    }
    const items = state.prompts.filter((p) => enabledSet.has(getPromptId(p)));
    const totalTok = items.reduce((s, p) => s + estimateTokens(p.content || ''), 0);

    const old = DOC.getElementById('nnpr-bind-view-modal');
    if (old) old.remove();
    const host = DOC.getElementById(ROOT_ID) || DOC.body;
    const mask = DOC.createElement('div');
    mask.id = 'nnpr-bind-view-modal';
    mask.className = 'nnpr-submodal-mask';
    mask.innerHTML = `
      <div class="nnpr-submodal" style="width:min(520px,100%); max-height:84dvh;">
        <div class="nnpr-submodal-hd">
          <div>
            <strong>👁️ ${scopeType === 'chat' ? '本聊天' : `角色「${escapeHtml(info.charName || '')}」`}绑定快照内容</strong>
            <div class="nnpr-muted" style="margin-top:2px;">备注：${escapeHtml(bind.label || '已保存')}${boundSub ? ` · 子方案：${escapeHtml(boundSub.name)}` : ''}</div>
          </div>
          <button type="button" class="nnpr-btn nnpr-btn-icon" data-bv-close="1">✕</button>
        </div>
        <div class="nnpr-submodal-bd" style="display:flex; flex-direction:column; gap:6px;">
          <div class="nnpr-muted" style="font-size:12px;">共开启 <b>${items.length}</b> 条 · 估算总计 <b>~${totalTok}</b> tokens</div>
          ${
            items.length === 0
              ? '<div class="nnpr-empty" style="padding:12px;">该快照未匹配到当前预设中的已开启条目</div>'
              : items
                  .map((p) => {
                    const pos = getPromptPositionInfo(p);
                    const posTag = pos.type === 'in_chat' ? `@D${pos.depth}` : '相对';
                    const tok = estimateTokens(p.content || '');
                    return `<div style="display:flex; align-items:center; justify-content:space-between; gap:6px; padding:6px 9px; border-radius:9px; background:var(--nn-bg-soft); border:1px solid var(--nn-border); font-size:12.5px;">
                      <span style="flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(p.name || getPromptId(p))}</span>
                      <span class="nnpr-badge nnpr-badge-muted" style="flex-shrink:0; font-size:10.5px;">${escapeHtml(posTag)} · ~${tok}t</span>
                    </div>`;
                  })
                  .join('')
          }
        </div>
        <div class="nnpr-submodal-ft">
          <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-bv-close="1">知道了</button>
        </div>
      </div>
    `;
    mask.addEventListener('click', (e) => {
      if (e.target === mask || e.target.closest('[data-bv-close]')) mask.remove();
    });
    host.appendChild(mask);
  }

  function renderSubPresetsTab() {
    const pData = getPresetStoreData(state.currentPreset);
    const lockedSet = new Set(pData.lockedIds);
    const defaultUnknown = getSubPresetUnknownRule();

    if (state.editingSubPreset) {
      const draft = state.editingSubPreset;
      const q = state.subEntrySearch.trim().toLowerCase();
      const filtered = state.prompts.filter((p) => !q || (p.name || '').toLowerCase().includes(q));

      return `
        <div class="nnpr-card">
          <div class="nnpr-toolbar" style="justify-content:space-between;">
            <strong>${draft.isNew ? '新建子预设方案' : '编辑子预设方案'}</strong>
            <div style="display:flex; gap:6px;">
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="sub-cancel">取消</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="sub-save">保存</button>
            </div>
          </div>
          <input type="text" class="nnpr-input" id="nnpr-sub-name" placeholder="方案名称（如：日常文风 / 剧情模式 / 精简版）" value="${escapeHtml(
            draft.name
          )}" />
          <div class="nnpr-muted">通用破限/核心条目选 <b>不管</b>，切换方案时不会动它（也不会动温度/Top P 等采样参数）。</div>
          <div class="nnpr-toolbar">
            <input type="text" class="nnpr-input" id="nnpr-sub-entry-search" placeholder="筛选条目..." value="${escapeHtml(
              state.subEntrySearch
            )}" style="flex:1;" />
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="sub-all" data-val="keep">全不管</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="sub-all" data-val="on">全开</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="sub-all" data-val="off">全关</button>
          </div>
        </div>
        <div class="nnpr-section">
          <div class="nnpr-section-list" data-scroll-key="sub-edit-list" style="max-height:52dvh; overflow-y:auto;">
            ${
              filtered.length === 0
                ? `<div class="nnpr-empty">没有匹配的条目</div>`
                : filtered
                    .map((p) => {
                      const pid = getPromptId(p);
                      const rule = draft.rules[pid] || defaultUnknown;
                      const isLocked = lockedSet.has(pid);
                      return `
                        <div class="nnpr-row-wrap">
                          <div class="nnpr-row">
                            <div class="nnpr-row-main">
                              <span class="nnpr-item-name" style="cursor:default;">${
                                isLocked ? '🔒 ' : ''
                              }${escapeHtml(p.name || pid)}</span>
                            </div>
                            <div class="nnpr-tri-group">
                              <button type="button" class="nnpr-tri-btn ${
                                rule === 'on' ? 'active-on' : ''
                              }" data-action="set-rule" data-id="${escapeHtml(pid)}" data-rule="on">开</button>
                              <button type="button" class="nnpr-tri-btn ${
                                rule === 'off' ? 'active-off' : ''
                              }" data-action="set-rule" data-id="${escapeHtml(pid)}" data-rule="off">关</button>
                              <button type="button" class="nnpr-tri-btn ${
                                rule === 'keep' ? 'active-keep' : ''
                              }" data-action="set-rule" data-id="${escapeHtml(pid)}" data-rule="keep">不管</button>
                            </div>
                          </div>
                        </div>
                      `;
                    })
                    .join('')
            }
          </div>
        </div>
      `;
    }

    const subs = pData.subPresets;
    const chatInfo = getCurrentChatContextInfo();
    const curChatBind = chatInfo.chatKey ? pData.chatBindings[chatInfo.chatKey] : null;
    const curCharBind = chatInfo.charKey ? pData.charBindings[chatInfo.charKey] : null;
    const lastSnap = pData.lastChatSnapshot;
    const lastSnapEntries =
      lastSnap && Array.isArray(lastSnap.enabledIds)
        ? state.prompts.filter((p) => lastSnap.enabledIds.includes(getPromptId(p)))
        : [];

    return `
      <div class="nnpr-toolbar">
        <button type="button" class="nnpr-btn nnpr-btn-primary" data-action="sub-snapshot">📸 按当前开关新建</button>
        <button type="button" class="nnpr-btn" data-action="sub-new">＋ 空白子方案</button>
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; width:100%; padding:6px 8px; border-radius:10px; background:rgba(128,128,150,0.08);">
          <span style="font-size:12px; font-weight:600;">新条目默认：</span>
          <div class="nnpr-tri-group">
            <button type="button" class="nnpr-tri-btn ${defaultUnknown === 'off' ? 'active-off' : ''}" data-action="set-sub-unknown-rule" data-val="off">关</button>
            <button type="button" class="nnpr-tri-btn ${defaultUnknown === 'on' ? 'active-on' : ''}" data-action="set-sub-unknown-rule" data-val="on">开</button>
            <button type="button" class="nnpr-tri-btn ${defaultUnknown === 'keep' ? 'active-keep' : ''}" data-action="set-sub-unknown-rule" data-val="keep">不管</button>
          </div>
          <span class="nnpr-muted" style="font-size:11px;">切子方案时未记录的新条目按此处理（🔒 锁定条目永远不受影响）</span>
        </div>
        ${
          state.lastSubPresetUndo && state.lastSubPresetUndo.presetName === state.currentPreset
            ? `<button type="button" class="nnpr-btn nnpr-btn-sm" data-action="undo-sub" title="退回应用「${escapeHtml(state.lastSubPresetUndo.subName)}」前的条目开关">↩️ 撤销上次切换</button>`
            : ''
        }
      </div>

      ${
        chatInfo.chatKey || chatInfo.charKey
          ? `<div class="nnpr-card">
              <div class="nnpr-muted"><b>📌 聊天 / 角色快捷绑定</b>（仅作记录与手动一键恢复，不自动改动开关与参数）</div>
              <div class="nnpr-toolbar">
                ${
                  chatInfo.chatKey
                    ? `<button type="button" class="nnpr-btn nnpr-btn-sm" data-action="bind-cur-chat">💬 保存当前开关到本聊天</button>`
                    : ''
                }
                ${
                  chatInfo.charKey
                    ? `<button type="button" class="nnpr-btn nnpr-btn-sm" data-action="bind-cur-char">🎭 保存当前开关到「${escapeHtml(
                        chatInfo.charName
                      )}」</button>`
                    : ''
                }
              </div>
              ${
                curChatBind
                  ? `<div class="nnpr-row" style="padding:4px 0; flex-wrap:wrap;">
                      <span class="nnpr-muted">💬 本聊天已绑：<b>${renderBindLabelHtml(curChatBind, subs)}</b></span>
                      <div style="display:flex; gap:4px; flex-wrap:wrap;">
                        <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="restore-chat-bind">⚡ 恢复</button>
                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="rename-chat-bind">✏️ 改名</button>
                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="view-chat-bind">👁️ 看内容</button>
                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="unbind-chat">解绑</button>
                      </div>
                    </div>`
                  : ''
              }
              ${
                curCharBind
                  ? `<div class="nnpr-row" style="padding:4px 0; flex-wrap:wrap;">
                      <span class="nnpr-muted">🎭 角色「${escapeHtml(chatInfo.charName)}」已绑：<b>${renderBindLabelHtml(
                        curCharBind,
                        subs
                      )}</b></span>
                      <div style="display:flex; gap:4px; flex-wrap:wrap;">
                        <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="restore-char-bind">⚡ 恢复</button>
                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="rename-char-bind">✏️ 改名</button>
                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="view-char-bind">👁️ 看内容</button>
                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="unbind-char">解绑</button>
                      </div>
                    </div>`
                  : ''
              }
            </div>`
          : ''
      }

      ${
        lastSnap
          ? `<div class="nnpr-section">
              <div class="nnpr-section-head" data-action="toggle-last-chat-entries">
                <span>${state.showLastChatEntries ? '▾' : '▸'} 🕒 上次聊天开启的条目（${lastSnapEntries.length} 条${
                  lastSnap.charName ? ` · ${escapeHtml(lastSnap.charName)}` : ''
                }）</span>
                <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="restore-last-chat">↩️ 恢复上次</button>
              </div>
              ${
                state.showLastChatEntries
                  ? `<div class="nnpr-preset-preview">
                      ${
                        lastSnapEntries.length === 0
                          ? `<span class="nnpr-muted">上次聊天该预设未开启任何条目</span>`
                          : lastSnapEntries
                              .map(
                                (p) =>
                                  `<span class="nnpr-badge ${p.enabled ? 'nnpr-badge-green' : 'nnpr-badge-muted'}">${
                                    p.enabled ? '✓ ' : ''
                                  }${escapeHtml(p.name || getPromptId(p))}</span>`
                              )
                              .join('')
                      }
                    </div>`
                  : ''
              }
            </div>`
          : ''
      }

      <div class="nnpr-muted">已锁定 <b>${pData.lockedIds.length}</b> 条常驻条目（点方案名展开即可看当前状态：🔴缺失 / 🔵多出 / 🟢对齐）。</div>
      ${
        subs.length === 0
          ? `<div class="nnpr-card"><div class="nnpr-empty">还没有给这个预设绑定子方案，点上方按钮一键保存当前条目开关状态。</div></div>`
          : `<div class="nnpr-section"><div class="nnpr-section-list">
              ${subs
                .map((s, idx) => {
                  const rules = s.rules || {};
                  const vals = Object.values(rules);
                  const onCount = vals.filter((v) => v === 'on').length;
                  const offCount = vals.filter((v) => v === 'off').length;
                  const isExp = state.expandedSubIds.has(s.id);
                  const aligned = [];
                  const missing = [];
                  const extra = [];
                  for (const p of state.prompts) {
                    const pid = getPromptId(p);
                    const r = rules[pid] || defaultUnknown;
                    if (r === 'on') {
                      if (p.enabled) aligned.push(p);
                      else missing.push(p);
                    } else if (r === 'off') {
                      if (p.enabled && !lockedSet.has(pid)) extra.push(p);
                    }
                  }
                  const isExact = missing.length === 0 && extra.length === 0 && (onCount + offCount > 0 || defaultUnknown === 'off');
                  const isMasked = isSubCurrentlyMasked(s);
                  const globalMaskOn = (state.store.presetMaskMode || 'none') !== 'none';

                  return `
                    <div class="nnpr-row-wrap">
                      <div class="nnpr-row">
                        <div class="nnpr-row-main" data-action="toggle-sub-preview" data-id="${escapeHtml(
                          s.id
                        )}" style="cursor:pointer;" title="点击展开对比当前开启条目">
                          <span class="nnpr-item-name">${isExp ? '▾' : '▸'} ${renderMaskedSubName(s, idx)}</span>
                          <button type="button" class="nnpr-eye-btn" data-action="toggle-sub-eye" data-id="${escapeHtml(
                            s.id
                          )}" title="${
                            globalMaskOn
                              ? isMasked
                                ? '点击临时查看真实名称'
                                : '点击重新遮罩'
                              : isMasked
                                ? '点击取消单独遮罩'
                                : '点击单独打码此方案'
                          }">${isMasked ? '👁️' : globalMaskOn ? '🙈' : '👁️'}</button>
                          <span class="nnpr-badge nnpr-badge-green">开 ${onCount}</span>
                          ${
                            isExact
                              ? `<span class="nnpr-badge nnpr-badge-green">✓ 吻合</span>`
                              : `${missing.length > 0 ? `<span class="nnpr-badge nnpr-badge-red">缺 ${missing.length}</span>` : ''}${
                                  extra.length > 0 ? `<span class="nnpr-badge nnpr-badge-blue">多 ${extra.length}</span>` : ''
                                }`
                          }
                        </div>
                        <div class="nnpr-row-actions">
                          <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="apply-sub" data-id="${escapeHtml(
                            s.id
                          )}">应用</button>
                          <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="overwrite-sub" data-id="${escapeHtml(
                            s.id
                          )}" title="用当前预设的条目开关状态直接覆盖此子方案（保留原 ID 与绑定）">🔄 覆盖</button>
                          <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="edit-sub" data-id="${escapeHtml(
                            s.id
                          )}">编辑</button>
                          <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="move-sub-up" data-id="${escapeHtml(
                            s.id
                          )}" ${idx === 0 ? 'disabled' : ''}>↑</button>
                          <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="move-sub-down" data-id="${escapeHtml(
                            s.id
                          )}" ${idx === subs.length - 1 ? 'disabled' : ''}>↓</button>
                          <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-action="del-sub" data-id="${escapeHtml(
                            s.id
                          )}">删</button>
                        </div>
                      </div>
                      ${
                        isExp
                          ? `<div class="nnpr-preset-preview" style="flex-direction:column; gap:6px;">
                              <div style="display:flex; flex-wrap:wrap; gap:5px;">
                                ${missing
                                  .map(
                                    (p) =>
                                      `<span class="nnpr-badge nnpr-badge-red" title="方案要求开启，但当前未开">缺 · ${escapeHtml(
                                        p.name || getPromptId(p)
                                      )}</span>`
                                  )
                                  .join('')}
                                ${extra
                                  .map(
                                    (p) =>
                                      `<span class="nnpr-badge nnpr-badge-blue" title="当前已开，但方案要求关闭">多 · ${escapeHtml(
                                        p.name || getPromptId(p)
                                      )}</span>`
                                  )
                                  .join('')}
                                ${aligned
                                  .map(
                                    (p) =>
                                      `<span class="nnpr-badge nnpr-badge-green" title="与方案一致已开启">✓ ${escapeHtml(
                                        p.name || getPromptId(p)
                                      )}</span>`
                                  )
                                  .join('')}
                                ${
                                  missing.length === 0 && extra.length === 0 && aligned.length === 0
                                    ? `<span class="nnpr-muted">此方案未指定开启条目（仅关闭 ${offCount} 条）</span>`
                                    : ''
                                }
                              </div>
                              ${
                                chatInfo.chatKey || chatInfo.charKey
                                  ? `<div class="nnpr-toolbar">
                                      ${
                                        chatInfo.chatKey
                                          ? `<button type="button" class="nnpr-btn nnpr-btn-sm" data-action="bind-sub-chat" data-id="${escapeHtml(
                                              s.id
                                            )}">💬 绑定到本聊天</button>`
                                          : ''
                                      }
                                      ${
                                        chatInfo.charKey
                                          ? `<button type="button" class="nnpr-btn nnpr-btn-sm" data-action="bind-sub-char" data-id="${escapeHtml(
                                              s.id
                                            )}">🎭 绑定到当前角色</button>`
                                          : ''
                                      }
                                    </div>`
                                  : ''
                              }
                            </div>`
                          : ''
                      }
                    </div>
                  `;
                })
                .join('')}
            </div></div>`
      }
    `;
  }

  function renderPromptInlinePreview(p) {
    const pid = getPromptId(p);
    if (isPlaceholderPrompt(p)) {
      return `
        <div class="nnpr-inline-drawer">
          <div class="nnpr-muted">📌 这是酒馆内置占位符（<code>${escapeHtml(pid)}</code>），用于决定角色卡/世界书/聊天记录在提示词中的插入位置，无正文可编辑。</div>
        </div>
      `;
    }
    const dKey = `${state.currentPreset}:${pid}`;
    const curText =
      dKey in state.inlinePreviewDrafts
        ? state.inlinePreviewDrafts[dKey]
        : state.unsavedDrafts[dKey]?.content ?? p.content ?? '';
    const isDirty = curText !== (p.content || '');
    return `
      <div class="nnpr-inline-drawer" style="display:flex; flex-direction:column; gap:8px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
          <span class="nnpr-muted" data-preview-info="${escapeHtml(pid)}">📝 快速预览与修改 · 约 ${curText.length} 字 / ~${estimateTokens(
      curText
    )} tokens${isDirty ? ' · 未保存' : ''}</span>
          <div style="display:flex; gap:6px;">
            <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="inline-preview-save" data-id="${escapeHtml(
              pid
            )}">💾 保存</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="prompt-big-edit" data-id="${escapeHtml(
              pid
            )}">🪟 大窗精修</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="prompt-bagu-scan" data-id="${escapeHtml(
              pid
            )}" title="零 Token 本地检测 AI 套话与共享禁词">🩺 体检</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="jump-edit" data-id="${escapeHtml(
              pid
            )}">✏️ 精修</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="toggle-prompt-preview" data-id="${escapeHtml(
              pid
            )}">收起</button>
          </div>
        </div>
        <textarea class="nnpr-textarea nnpr-inline-preview-ta" data-id="${escapeHtml(
          pid
        )}" style="min-height:130px; font-size:12.5px;" placeholder="编辑提示词正文...">${escapeHtml(curText)}</textarea>
      </div>
    `;
  }

  function renderPromptInlineSettings(p) {
    const pid = getPromptId(p);
    if (isPlaceholderPrompt(p)) {
      return `<div class="nnpr-entry-settings"><span class="nnpr-muted">系统占位条目只支持调整开关与上下排序。</span></div>`;
    }
    const role = getPromptRole(p);
    const pos = getPromptPositionInfo(p);
    const isInChat = pos.type === 'in_chat';
    return `
      <div class="nnpr-entry-settings">
        <div class="nnpr-settings-grid">
          <select class="nnpr-select nnpr-set-role" data-id="${escapeHtml(pid)}">
            <option value="system" ${role === 'system' ? 'selected' : ''}>⚙️ System</option>
            <option value="user" ${role === 'user' ? 'selected' : ''}>👤 User</option>
            <option value="assistant" ${role === 'assistant' ? 'selected' : ''}>🤖 Assistant</option>
          </select>
          <select class="nnpr-select nnpr-set-postype" data-id="${escapeHtml(pid)}">
            <option value="relative" ${!isInChat ? 'selected' : ''}>相对位置</option>
            <option value="in_chat" ${isInChat ? 'selected' : ''}>聊天内插入 (@D)</option>
          </select>
          <input type="number" class="nnpr-input nnpr-set-depth" data-id="${escapeHtml(pid)}" value="${pos.depth}" placeholder="深度" style="width:68px; ${
      isInChat ? '' : 'display:none;'
    }" />
          <input type="number" class="nnpr-input nnpr-set-order" data-id="${escapeHtml(pid)}" value="${pos.order}" placeholder="顺序" style="width:70px; ${
      isInChat ? '' : 'display:none;'
    }" />
        </div>
        <div class="nnpr-muted">ID: <code>${escapeHtml(pid)}</code></div>
      </div>
    `;
  }

  function renderSnippetBar(targetId = 'nnpr-single-textarea') {
    const items = [
      ['dash', '- ␣'],
      ['bold', '**'],
      ['italic', '*'],
      ['user', '{{user}}'],
      ['char', '{{char}}'],
      ['h1', '# ␣'],
      ['h2', '## ␣'],
      ['h3', '### ␣'],
      ['angle', '&lt;&gt;'],
      ['tagend', '&lt;/&gt;'],
      ['tagpair', '&lt;&gt;&lt;/&gt;'],
      ['quote', '""'],
      ['bracket', '[]'],
      ['brace', '{{}}'],
      ['icode', '``'],
      ['hr', '---'],
    ];
    const sharedSnippets = getSharedSnippets();
    return `
      <div class="nnpr-charbar">
        ${items
          .map(
            ([key, label]) =>
              `<button type="button" class="nnpr-char-btn" data-action="insert-snippet" data-snippet="${key}" data-target="${targetId}">${label}</button>`
          )
          .join('')}
      </div>
      <div class="nnpr-snippet-strip">
        <span class="nnpr-muted" style="font-size:11px; flex-shrink:0;">📌</span>
        ${sharedSnippets
          .map(
            (sn) =>
              `<button type="button" class="nnpr-snippet-pill" data-action="insert-shared-snippet" data-sid="${escapeHtml(
                sn.id
              )}" data-target="${escapeHtml(targetId)}">${escapeHtml(sn.label)}</button>`
          )
          .join('')}
        <button type="button" class="nnpr-snippet-pill" data-action="manage-shared-snippets" style="opacity:0.85;">⚙️ 管理</button>
      </div>
    `;
  }

  function renderNewPromptCard() {
    const d = state.creatingPrompt;
    if (!d) return '';
    const isBatch = d.mode === 'batch';
    const isInChat = d.posType === 'in_chat';
    const items = Array.isArray(d.batchItems) ? d.batchItems : [];
    const selectedItems = items.filter((it) => it.selected);
    const totalTok = selectedItems.reduce((s, it) => s + estimateTokens(it.content || ''), 0);
    const pools = getRotationPools(state.currentPreset);

    const headerBar = `
      <div class="nnpr-toolbar" style="justify-content:space-between;">
        <strong>${isBatch ? '📄 0 Token 批量拆条新建' : '✨ 新建提示词条目'}</strong>
        <div style="display:flex; gap:6px;">
          <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="new-prompt-cancel">取消</button>
          ${
            isBatch
              ? `<button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" id="nnpr-batch-new-submit-btn" data-action="batch-new-submit" ${
                  selectedItems.length === 0 || d.submitting ? 'disabled' : ''
                }>${d.submitting ? '写入中...' : `📥 确认写入 (${selectedItems.length}条)`}</button>`
              : `<button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="new-prompt-submit">💾 确认创建</button>`
          }
        </div>
      </div>
      <div class="nnpr-pills" style="margin-bottom:4px;">
        <button type="button" class="nnpr-pill ${!isBatch ? 'active' : ''}" data-action="new-prompt-mode" data-mode="single">📝 单条新建</button>
        <button type="button" class="nnpr-pill ${isBatch ? 'active' : ''}" data-action="new-prompt-mode" data-mode="batch">📄 批量拆条（0 Token）</button>
      </div>`;

    if (!isBatch) {
      return `
        <div class="nnpr-card">
          ${headerBar}
          <div class="nnpr-pills">
            <button type="button" class="nnpr-pill" data-action="new-prompt-tpl" data-tpl="blank">空白条目</button>
            <button type="button" class="nnpr-pill" data-action="new-prompt-tpl" data-tpl="style">✍️ 文风模块</button>
            <button type="button" class="nnpr-pill" data-action="new-prompt-tpl" data-tpl="depth">📌 @D 深度插入</button>
          </div>
          <input type="text" class="nnpr-input" id="nnpr-new-prompt-name" placeholder="条目标题（如：文风补丁 / 视角控制）" value="${escapeHtml(
            d.name
          )}" />
          <div class="nnpr-settings-grid">
            <select class="nnpr-select" id="nnpr-new-prompt-role">
              <option value="system" ${d.role === 'system' ? 'selected' : ''}>⚙️ System</option>
              <option value="user" ${d.role === 'user' ? 'selected' : ''}>👤 User</option>
              <option value="assistant" ${d.role === 'assistant' ? 'selected' : ''}>🤖 Assistant</option>
            </select>
            <select class="nnpr-select" id="nnpr-new-prompt-postype">
              <option value="relative" ${!isInChat ? 'selected' : ''}>相对位置</option>
              <option value="in_chat" ${isInChat ? 'selected' : ''}>聊天内 (@D)</option>
            </select>
            <input type="number" class="nnpr-input" id="nnpr-new-prompt-depth" value="${d.depth}" placeholder="深度" style="width:66px; ${
        isInChat ? '' : 'display:none;'
      }" />
            <input type="number" class="nnpr-input" id="nnpr-new-prompt-order" value="${d.order}" placeholder="顺序" style="width:68px; ${
        isInChat ? '' : 'display:none;'
      }" />
            <select class="nnpr-select" id="nnpr-new-prompt-insert">
              <option value="bottom" ${d.insertAt === 'bottom' ? 'selected' : ''}>📍 插入：加到末尾</option>
              <option value="top" ${d.insertAt === 'top' ? 'selected' : ''}>📍 插入：加到顶部</option>
              <option value="before" ${d.insertAt === 'before' ? 'selected' : ''}>📍 插入：指定条目上方</option>
              <option value="after" ${d.insertAt === 'after' ? 'selected' : ''}>📍 插入：指定条目下方</option>
            </select>
            ${
              d.insertAt === 'before' || d.insertAt === 'after'
                ? `<select class="nnpr-select" id="nnpr-new-prompt-anchor" style="grid-column: 1 / -1;">
                    <option value="">— 选择锚点条目 —</option>
                    ${state.prompts
                      .map((p, idx) => {
                        const pid = getPromptId(p);
                        return `<option value="${escapeHtml(pid)}" ${d.insertAnchorId === pid ? 'selected' : ''}>#${idx + 1} · ${escapeHtml(p.name || pid)}</option>`;
                      })
                      .join('')}
                  </select>`
                : ''
            }
            ${
              (getPresetStoreData(state.currentPreset).folders || []).length > 0
                ? `<select class="nnpr-select" id="nnpr-new-prompt-folder">
                    <option value="">不进文件夹</option>
                    ${getPresetStoreData(state.currentPreset)
                      .folders.map(
                        (f) =>
                          `<option value="${escapeHtml(f.id)}" ${d.folderId === f.id ? 'selected' : ''}>📁 ${escapeHtml(
                            f.name
                          )}</option>`
                      )
                      .join('')}
                  </select>`
                : ''
            }
          </div>
          ${renderSnippetBar('nnpr-new-prompt-content')}
          <textarea class="nnpr-textarea" id="nnpr-new-prompt-content" style="min-height:150px;" placeholder="输入新条目的正文内容...">${escapeHtml(
            d.content
          )}</textarea>
        </div>
      `;
    }

    return `
      <div class="nnpr-card" style="display:flex; flex-direction:column; gap:8px;">
        ${headerBar}
        <div class="nnpr-pills">
          ${[
            ['smart', '✨ 智能识别'],
            ['markdown', '# Markdown 标题'],
            ['xml', '<> XML 标签'],
            ['delimiter', '--- 分隔符'],
          ]
            .map(
              ([m, lb]) =>
                `<button type="button" class="nnpr-pill ${d.batchSplitMode === m ? 'active' : ''}" data-action="batch-new-split-mode" data-val="${m}">${lb}</button>`
            )
            .join('')}
        </div>
        ${
          d.batchSplitMode === 'delimiter'
            ? `<div style="display:flex; gap:6px; align-items:center; flex-wrap:wrap;">
                <span class="nnpr-muted" style="font-size:11.5px;">分隔符：</span>
                <select class="nnpr-select" id="nnpr-batch-new-delim-preset" style="font-size:12px;">
                  <option value="===" ${!d.batchUseCustomDelim && (d.batchCustomDelim === '===' || d.batchCustomDelim === '---') ? 'selected' : ''}>=== 或 --- 独占一行</option>
                  <option value="blank" ${!d.batchUseCustomDelim && d.batchCustomDelim === 'blank' ? 'selected' : ''}>空行分段</option>
                  <option value="custom" ${d.batchUseCustomDelim ? 'selected' : ''}>自定义分隔行</option>
                </select>
                ${
                  d.batchUseCustomDelim
                    ? `<input type="text" class="nnpr-input" id="nnpr-batch-new-delim" value="${escapeHtml(d.batchCustomDelim)}" placeholder="如：*** 或 ====" style="flex:1; min-width:110px;" />`
                    : ''
                }
              </div>`
            : ''
        }
        <div style="display:flex; gap:10px; flex-wrap:wrap; font-size:12px;">
          <label style="display:inline-flex; align-items:center; gap:5px;">
            <input type="checkbox" id="nnpr-batch-new-keep-header" ${d.batchKeepHeader !== false ? 'checked' : ''} />
            正文保留标题行（如 # 内容）
          </label>
          ${
            d.batchSplitMode === 'smart' || d.batchSplitMode === 'xml'
              ? `<label style="display:inline-flex; align-items:center; gap:5px;">
                  <input type="checkbox" id="nnpr-batch-new-keep-xml" ${d.batchKeepXmlTag !== false ? 'checked' : ''} />
                  正文保留外层 &lt;标签&gt;
                </label>`
              : ''
          }
        </div>
        <textarea class="nnpr-textarea" id="nnpr-batch-new-raw" style="min-height:130px; font-size:12.5px;" placeholder="把一整段多条文本粘贴在这里（如多个 # 标题、多个 <xml> 块或 === 分隔的小剧场），离线 0 Token 瞬间拆成多条预设...">${escapeHtml(
          d.batchRawText || ''
        )}</textarea>
        <div class="nnpr-settings-grid">
          <select class="nnpr-select" id="nnpr-new-prompt-role">
            <option value="system" ${d.role === 'system' ? 'selected' : ''}>⚙️ System</option>
            <option value="user" ${d.role === 'user' ? 'selected' : ''}>👤 User</option>
            <option value="assistant" ${d.role === 'assistant' ? 'selected' : ''}>🤖 Assistant</option>
          </select>
          <select class="nnpr-select" id="nnpr-new-prompt-postype">
            <option value="relative" ${!isInChat ? 'selected' : ''}>相对位置</option>
            <option value="in_chat" ${isInChat ? 'selected' : ''}>聊天内 (@D)</option>
          </select>
          <input type="number" class="nnpr-input" id="nnpr-new-prompt-depth" value="${d.depth}" placeholder="深度" style="width:66px; ${
      isInChat ? '' : 'display:none;'
    }" />
          <input type="number" class="nnpr-input" id="nnpr-new-prompt-order" value="${d.order}" placeholder="顺序" style="width:68px; ${
      isInChat ? '' : 'display:none;'
    }" />
          <select class="nnpr-select" id="nnpr-new-prompt-insert">
            <option value="bottom" ${d.insertAt === 'bottom' ? 'selected' : ''}>加到末尾</option>
            <option value="top" ${d.insertAt === 'top' ? 'selected' : ''}>加到顶部</option>
          </select>
          <label style="display:inline-flex; align-items:center; gap:5px; font-size:12px;">
            <input type="checkbox" id="nnpr-batch-new-enabled" ${d.batchEnabled !== false ? 'checked' : ''} />
            默认开启
          </label>
        </div>
        ${renderBaiBaiGroupPicker('batch-new', d.batchBaiBaiChoice, d.batchBaiBaiNewName, [state.currentPreset])}
        <div style="display:flex; flex-direction:column; gap:5px; padding:7px 9px; border-radius:10px; background:var(--nn-bg-soft); border:1px solid var(--nn-border);">
          <div class="nnpr-muted" style="font-size:11.5px;">🎡 写入后顺便加入轮换池（可选，批量导入小剧场一步到位）：</div>
          <select class="nnpr-select" id="nnpr-batch-new-pool">
            <option value="__none__" ${d.batchPoolChoice === '__none__' ? 'selected' : ''}>不加入轮换池</option>
            ${pools
              .map(
                (pl) =>
                  `<option value="pool:${escapeHtml(pl.id)}" ${d.batchPoolChoice === `pool:${pl.id}` ? 'selected' : ''}>🎡 ${escapeHtml(pl.name)} (${(pl.promptIds || []).length}条)</option>`
              )
              .join('')}
            <option value="new" ${d.batchPoolChoice === 'new' ? 'selected' : ''}>➕ 新建轮换池并加入...</option>
          </select>
          ${
            d.batchPoolChoice === 'new'
              ? `<input type="text" class="nnpr-input" id="nnpr-batch-new-pool-name" value="${escapeHtml(d.batchPoolNewName || '')}" placeholder="输入新建的轮换池名称（如：圣诞小剧场）..." />`
              : ''
          }
        </div>
        <div id="nnpr-batch-new-preview-box" style="display:flex; flex-direction:column; gap:6px;">
          ${renderBatchNewPreviewInnerHtml(d)}
        </div>
      </div>
    `;
  }

  function renderBaiBaiGroupPicker(pickerId, choiceVal, newNameVal, targetPresets, includeAuto = false, autoOpt = null) {
    const groupNameMap = new Map(); // groupName -> count
    for (const pName of targetPresets || []) {
      const cached = state.baibaiGroupsCache[pName];
      if (!cached || !Array.isArray(cached.groups)) continue;
      for (const g of cached.groups) {
        const cnt = Object.values(cached.prompts || {}).filter((m) => m && m.groupId === g.id).length;
        if (!groupNameMap.has(g.name)) groupNameMap.set(g.name, cnt);
      }
    }
    const groupNames = Array.from(groupNameMap.entries());
    return `
      <div style="display:flex; flex-direction:column; gap:5px; padding:7px 9px; border-radius:10px; background:var(--nn-bg-soft); border:1px solid var(--nn-border);">
        <div class="nnpr-muted" style="font-size:11.5px;">📁 放入柏宝箱分组文件夹（同步写入目标预设）：</div>
        <select class="nnpr-select nnpr-bb-picker" data-picker="${escapeHtml(pickerId)}">
          ${
            includeAuto
              ? `<option value="${escapeHtml(autoOpt?.value || '__auto__')}" ${choiceVal === (autoOpt?.value || '__auto__') ? 'selected' : ''}>${escapeHtml(autoOpt?.label || '✨ 自动跟随参考预设的同名柏宝箱分组')}</option>`
              : ''
          }
          <option value="__none__" ${choiceVal === '__none__' ? 'selected' : ''}>📂 不归入分组（保持未分组）</option>
          ${groupNames
            .map(
              ([gName, cnt]) =>
                `<option value="name:${escapeHtml(gName)}" ${
                  choiceVal === `name:${gName}` ? 'selected' : ''
                }>📁 ${escapeHtml(gName)}${targetPresets.length === 1 ? ` (${cnt}条)` : ''}</option>`
            )
            .join('')}
          <option value="new" ${choiceVal === 'new' ? 'selected' : ''}>➕ 新建柏宝箱分组文件夹...</option>
        </select>
        ${
          choiceVal === 'new'
            ? `<input type="text" class="nnpr-input nnpr-bb-newname" data-picker="${escapeHtml(
                pickerId
              )}" placeholder="输入新建的柏宝箱分组文件夹名称..." value="${escapeHtml(newNameVal || '')}" />`
            : ''
        }
      </div>
    `;
  }

  function renderPromptCopyPanel(p) {
    const pid = getPromptId(p);
    const q = state.copyTargetSearch.trim().toLowerCase();
    const candidates = state.allNames.filter((n) => !q || n.toLowerCase().includes(q)).slice(0, 50);
    const selectedCount = state.copyTargetPresets.size;
    const selectedTargets = Array.from(state.copyTargetPresets);

    return `
      <div class="nnpr-entry-settings">
        <div class="nnpr-toolbar" style="justify-content:space-between;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${
              !isProtectedPrompt(p)
                ? `<button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="dup-below" data-id="${escapeHtml(
                    pid
                  )}">📄 复制到本条下方</button>`
                : ''
            }
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="copy-text-full" data-id="${escapeHtml(
              pid
            )}">📋 复制标题+正文</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="copy-text-only" data-id="${escapeHtml(
              pid
            )}">📝 仅复制正文</button>
          </div>
          <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="close-copy-panel">收起</button>
        </div>
        ${
          isProtectedPrompt(p)
            ? `<div class="nnpr-muted">系统/占位条目请到「跨预设缝合」里覆盖同步，不支持重复复制。</div>`
            : `<div class="nnpr-muted">按相对顺序缝合复制到其他预设（已选 <b>${selectedCount}</b> 个）：</div>
              <input type="text" class="nnpr-input" id="nnpr-copy-target-search" placeholder="搜索目标预设..." value="${escapeHtml(
                state.copyTargetSearch
              )}" />
              <div class="nnpr-copy-targets">
                ${
                  candidates.length === 0
                    ? `<div class="nnpr-empty" style="padding:12px;">没有匹配的预设</div>`
                    : candidates
                        .map((pName) => {
                          const isSel = state.copyTargetPresets.has(pName);
                          return `
                            <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="toggle-copy-target" data-preset="${escapeHtml(
                            pName
                          )}">
                              <span>${isSel ? '☑' : '☐'}</span>
                              <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(
                                pName
                              )}</span>
                            </div>
                          `;
                        })
                        .join('')
                }
              </div>
              ${
                selectedCount > 0
                  ? renderBaiBaiGroupPicker('single-copy', state.copyBaiBaiChoice, state.copyBaiBaiNewName, selectedTargets, false)
                  : ''
              }
              <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" style="width:100%;" data-action="confirm-copy-presets" data-id="${escapeHtml(
                pid
              )}" ${selectedCount === 0 ? 'disabled' : ''}>确认按相对顺序复制到选中的 ${selectedCount} 个预设</button>`
        }
      </div>
    `;
  }

  function renderFolderEditorCard() {
    const draft = state.editingFolder;
    if (!draft) return '';
    const pData = getPresetStoreData(state.currentPreset);
    const otherFolderMap = new Map();
    pData.folders.forEach((f) => {
      if (f.id === draft.id) return;
      (f.ids || []).forEach((id) => otherFolderMap.set(id, f.name));
    });

    const q = state.folderPromptSearch.trim().toLowerCase();
    const list = state.prompts.filter((p) => !q || (p.name || '').toLowerCase().includes(q));

    return `
      <div class="nnpr-card">
        <div class="nnpr-toolbar" style="justify-content:space-between;">
          <strong>${draft.isNew ? '📁 新建文件夹分组' : '📁 编辑文件夹分组'}</strong>
          <div style="display:flex; gap:6px;">
            ${
              !draft.isNew
                ? `<button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-action="folder-del" data-id="${escapeHtml(
                    draft.id
                  )}">解散</button>`
                : ''
            }
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="folder-cancel">取消</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="folder-save">💾 保存</button>
          </div>
        </div>
        <input type="text" class="nnpr-input" id="nnpr-folder-name" placeholder="文件夹名称（如：文风 / 破限 / 视角 / 剧情增强）" value="${escapeHtml(
          draft.name
        )}" />
        <label class="nnpr-rec-item" data-action="folder-toggle-exclusive">
          <div class="nnpr-switch ${draft.exclusive ? 'on' : ''}"></div>
          <span>单选模式（多选一：组内开一条自动关闭其他条）</span>
        </label>
        <div class="nnpr-muted">勾选要放入此文件夹的条目（已选 <b>${draft.ids.size}</b> 条）：</div>
        <input type="text" class="nnpr-input" id="nnpr-folder-prompt-search" placeholder="筛选条目..." value="${escapeHtml(
          state.folderPromptSearch
        )}" />
        <div class="nnpr-copy-targets" style="max-height:210px;">
          ${
            list.length === 0
              ? `<div class="nnpr-empty" style="padding:12px;">没有匹配的条目</div>`
              : list
                  .map((p) => {
                    const pid = getPromptId(p);
                    const isSel = draft.ids.has(pid);
                    const otherName = otherFolderMap.get(pid);
                    return `
                      <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="folder-toggle-id" data-id="${escapeHtml(
                      pid
                    )}">
                        <span>${isSel ? '☑' : '☐'}</span>
                        <span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(
                          p.name || pid
                        )}</span>
                        ${
                          otherName
                            ? `<span class="nnpr-badge nnpr-badge-muted">原在:${escapeHtml(otherName)}</span>`
                            : ''
                        }
                      </div>
                    `;
                  })
                  .join('')
          }
        </div>
      </div>
    `;
  }


  // ===== 🎡 专属轮换池 2.0（多条轮换 + 钉住 + 不放回抽签 + 全池联动） =====
  const PROMPT_COLOR_TAGS = [
    { id: 'red', dot: '🔴', label: '核心' },
    { id: 'yellow', dot: '🟡', label: '小剧场' },
    { id: 'green', dot: '🟢', label: '彩蛋' },
    { id: 'purple', dot: '🟣', label: '多人卡' },
    { id: 'blue', dot: '🔵', label: '待调教' },
  ];

  function getPromptColorTag(presetName, pid) {
    const pData = getPresetStoreData(presetName);
    if (!pData.colorTags || typeof pData.colorTags !== 'object') pData.colorTags = {};
    const cid = pData.colorTags[pid] || '';
    return PROMPT_COLOR_TAGS.find((c) => c.id === cid) || null;
  }

  function normalizeRotationPool(pl) {
    if (!pl || typeof pl !== 'object') return null;
    const rawIds = Array.isArray(pl.promptIds) ? pl.promptIds : Array.isArray(pl.ids) ? pl.ids : [];
    pl.promptIds = Array.from(new Set(rawIds.map(String).filter(Boolean)));
    pl.ids = pl.promptIds; // 向后兼容 v1.9.0
    const pc = Number(pl.pickCount);
    pl.pickCount = pc === 2 || pc === 3 ? pc : 1;
    pl.exclusive = pl.exclusive !== false;
    pl.noRepeat = pl.noRepeat !== false;
    pl.usedIds = Array.isArray(pl.usedIds) ? pl.usedIds.map(String) : [];
    pl.pinnedIds = Array.isArray(pl.pinnedIds) ? pl.pinnedIds.map(String) : [];
    pl.cursor = Number.isFinite(Number(pl.cursor)) && Number(pl.cursor) >= 0 ? Math.floor(Number(pl.cursor)) : 0;
    return pl;
  }

  function getRotationPools(presetName = state.currentPreset) {
    if (!presetName) return [];
    const pData = getPresetStoreData(presetName);
    if (!Array.isArray(pData.rotationPools)) pData.rotationPools = [];
    pData.rotationPools.forEach(normalizeRotationPool);
    return pData.rotationPools;
  }

  function getActiveRotationPool(presetName = state.currentPreset) {
    const pools = getRotationPools(presetName);
    if (pools.length === 0) return null;
    const found = pools.find((pl) => pl.id === state.activeRotationPoolId);
    if (found) return found;
    state.activeRotationPoolId = pools[0].id;
    return pools[0];
  }

  function isDecorativeDividerEntry(p) {
    const name = String(p?.name || '').trim();
    const content = String(p?.content || '').trim();
    if (content.length >= 20) return false;
    return /^(?:[=＝\-—─━★☆◆◇■□●○✦✧•·]{2,}|【[^】]{1,24}】)/.test(name) || content.length === 0;
  }

  function computeNextPoolTargets(pool, mode = 'random') {
    normalizeRotationPool(pool);
    const promptMap = new Map(state.prompts.map((p) => [getPromptId(p), p]));
    const validIds = pool.promptIds.filter((id) => promptMap.has(id));
    if (validIds.length === 0) return { poolSet: new Set(), keepIds: [], pickedIds: [], titles: [] };

    const validSet = new Set(validIds);
    pool.pinnedIds = pool.pinnedIds.filter((id) => validSet.has(id));
    const pinnedActive = pool.pinnedIds.filter((id) => promptMap.get(id)?.enabled);
    const keepIds = pinnedActive.slice(0, pool.pickCount);
    const keepSet = new Set(keepIds);
    const need = Math.max(0, pool.pickCount - keepIds.length);
    const unpinnedIds = validIds.filter((id) => !keepSet.has(id));
    const curActiveUnpinned = new Set(unpinnedIds.filter((id) => promptMap.get(id)?.enabled));
    const pickedIds = [];

    if (need > 0 && unpinnedIds.length > 0) {
      if (mode === 'next') {
        const len = unpinnedIds.length;
        let cur = pool.cursor % len;
        const take = Math.min(need, len);
        for (let i = 0; i < take; i++) {
          pickedIds.push(unpinnedIds[(cur + i) % len]);
        }
        pool.cursor = (cur + take) % len;
      } else {
        // random with optional noRepeat
        const shuffle = (arr) => {
          const a = arr.slice();
          for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
          }
          return a;
        };
        if (pool.noRepeat) {
          const usedSet = new Set(pool.usedIds.filter((id) => validSet.has(id)));
          let fresh = unpinnedIds.filter((id) => !usedSet.has(id) && !curActiveUnpinned.has(id));
          if (fresh.length === 0) fresh = unpinnedIds.filter((id) => !usedSet.has(id));
          const shFresh = shuffle(fresh);
          while (pickedIds.length < need && shFresh.length > 0) {
            pickedIds.push(shFresh.shift());
          }
          if (pickedIds.length < need) {
            // 抽完一轮后重新洗牌补齐（避免同一次抽重）
            pool.usedIds = [];
            const pickedSet = new Set(pickedIds);
            const refill = shuffle(unpinnedIds.filter((id) => !pickedSet.has(id)));
            while (pickedIds.length < need && refill.length > 0) {
              pickedIds.push(refill.shift());
            }
          }
          const nextUsed = new Set(pool.usedIds.filter((id) => validSet.has(id)));
          pickedIds.forEach((id) => nextUsed.add(id));
          if (nextUsed.size >= unpinnedIds.length) pool.usedIds = [];
          else pool.usedIds = Array.from(nextUsed);
        } else {
          let candidates = unpinnedIds.filter((id) => !curActiveUnpinned.has(id));
          if (candidates.length < need) candidates = unpinnedIds.slice();
          const sh = shuffle(candidates);
          pickedIds.push(...sh.slice(0, need));
        }
      }
    }

    const finalIds = [...keepIds, ...pickedIds];
    const titles = finalIds.map((id) => `《${promptMap.get(id)?.name || id}》`);
    return { poolSet: validSet, keepIds, pickedIds, finalIds, titles };
  }

  async function spinRotationPool(pool, mode = 'random') {
    if (!pool || !state.currentPreset) return;
    try {
      const res = computeNextPoolTargets(pool, mode);
      if (res.poolSet.size === 0) {
        notify('当前轮换池里还没有有效条目', 'warning');
        return;
      }
      const finalSet = new Set(res.finalIds);
      state.prompts.forEach((p) => {
        const id = getPromptId(p);
        if (res.poolSet.has(id)) p.enabled = finalSet.has(id);
      });
      saveStore();
      await PR.updatePrompts(state.currentPreset, (list) =>
        list.map((p) => {
          const id = getPromptId(p);
          return res.poolSet.has(id) ? { ...p, enabled: finalSet.has(id) } : p;
        })
      );
      const prefix = mode === 'next' ? '⏭ 已切换至：' : '🎲 已抽中：';
      notify(`${prefix}${res.titles.join(' + ') || '无'}`, 'success');
      renderModalContent(true);
    } catch (err) {
      notify(`轮换池切换失败：${err?.message || err}`, 'error');
    }
  }

  async function spinAllRotationPools() {
    const pools = getRotationPools();
    if (pools.length === 0 || !state.currentPreset) return;
    try {
      const managedSet = new Set();
      const enableSet = new Set();
      const summaries = [];
      pools.forEach((pl) => {
        const res = computeNextPoolTargets(pl, 'random');
        if (res.poolSet.size === 0) return;
        res.poolSet.forEach((id) => managedSet.add(id));
        res.finalIds.forEach((id) => enableSet.add(id));
        summaries.push(`${pl.name}：${res.titles.join('+')}`);
      });
      if (managedSet.size === 0) {
        notify('所有轮换池均为空', 'warning');
        return;
      }
      state.prompts.forEach((p) => {
        const id = getPromptId(p);
        if (managedSet.has(id)) p.enabled = enableSet.has(id);
      });
      saveStore();
      await PR.updatePrompts(state.currentPreset, (list) =>
        list.map((p) => {
          const id = getPromptId(p);
          return managedSet.has(id) ? { ...p, enabled: enableSet.has(id) } : p;
        })
      );
      notify(`🎰 全池联动完成：${summaries.join(' ｜ ')}`, 'success');
      renderModalContent(true);
    } catch (err) {
      notify(`全池联动失败：${err?.message || err}`, 'error');
    }
  }

  async function turnOffRotationPool(pool) {
    if (!pool || !state.currentPreset) return;
    try {
      normalizeRotationPool(pool);
      const poolSet = new Set(pool.promptIds);
      state.prompts.forEach((p) => {
        if (poolSet.has(getPromptId(p))) p.enabled = false;
      });
      await PR.updatePrompts(state.currentPreset, (list) =>
        list.map((p) => (poolSet.has(getPromptId(p)) ? { ...p, enabled: false } : p))
      );
      notify(`已关闭轮换池「${pool.name}」全部条目`, 'success');
      renderModalContent(true);
    } catch (err) {
      notify(`关闭轮换池失败：${err?.message || err}`, 'error');
    }
  }

  function renderRotationPoolCapsule() {
    const pools = getRotationPools();
    if (pools.length === 0) return '';
    const pool = getActiveRotationPool();
    if (!pool) return '';
    normalizeRotationPool(pool);
    const promptMap = new Map(state.prompts.map((p) => [getPromptId(p), p]));
    const poolIds = pool.promptIds.filter((id) => promptMap.has(id));
    const activeEntries = poolIds.map((id) => promptMap.get(id)).filter((p) => p && p.enabled);
    const pinnedSet = new Set(pool.pinnedIds || []);
    return `
      <div style="display:flex; flex-direction:column; gap:6px; padding:8px 10px; margin-bottom:8px; border-radius:14px; background:rgba(128,128,150,0.10); border:1px solid rgba(128,128,150,0.18);">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">
          <button type="button" data-action="cycle-active-rotation-pool" style="background:none; border:none; padding:0; color:inherit; font-size:12.5px; font-weight:600; cursor:pointer;" title="点击切换轮换池">
            🎡 ${escapeHtml(pool.name)}${pools.length > 1 ? ` (${pools.findIndex((x) => x.id === pool.id) + 1}/${pools.length})` : ''}
          </button>
          <div style="display:flex; gap:4px; align-items:center; flex-wrap:wrap;">
            <span style="font-size:11px; opacity:0.72;">每次开</span>
            ${[1, 2, 3].map((n) => `<button type="button" class="nnpr-btn nnpr-btn-sm ${pool.pickCount === n ? 'nnpr-btn-primary' : ''}" data-action="rotation-pick-count" data-val="${n}" style="padding:2px 6px; font-size:11px; min-width:22px;">${n}</button>`).join('')}
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="rotation-next" style="padding:3px 7px;" title="顺序下一组">⏭</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="rotation-random" style="padding:3px 7px;" title="随机抽取">🎲</button>
            ${pools.length >= 2 ? `<button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="rotation-spin-all" style="padding:3px 7px;" title="所有轮换池一起换">🎰 全池</button>` : ''}
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="rotation-off" style="padding:3px 7px;" title="全关">⭕</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="open-rotation-mgr" style="padding:3px 7px;" title="管理轮换池">⚙</button>
          </div>
        </div>
        <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center;">
          ${
            activeEntries.length === 0
              ? `<span style="font-size:11.5px; opacity:0.68;">当前未开启（点 🎲 随机或 ⏭ 顺序抽取）</span>`
              : activeEntries
                  .map((p) => {
                    const id = getPromptId(p);
                    const isPinned = pinnedSet.has(id);
                    return `<span style="display:inline-flex; align-items:center; gap:4px; padding:3px 8px; border-radius:999px; font-size:11.5px; background:${
                      isPinned ? 'rgba(245,197,66,0.22)' : 'rgba(130,170,255,0.16)'
                    }; border:1px solid ${isPinned ? 'rgba(245,197,66,0.55)' : 'rgba(130,170,255,0.32)'}; max-width:100%;">
                      <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:180px;">${escapeHtml(p.name || id)}</span>
                      <button type="button" data-action="rotation-toggle-pin" data-id="${escapeHtml(id)}" style="background:none; border:none; padding:0; cursor:pointer; font-size:11.5px; opacity:${isPinned ? '1' : '0.55'};" title="${isPinned ? '已钉住（换签保留）' : '点击钉住保留'}">📌</button>
                    </span>`;
                  })
                  .join('')
          }
        </div>
      </div>
    `;
  }

  function openRotationPoolModal() {
    const presetName = state.currentPreset;
    if (!presetName) return;
    const old = DOC.getElementById('nnpr-rotation-modal');
    if (old) old.remove();
    const pData = getPresetStoreData(presetName);
    if (!Array.isArray(pData.rotationPools)) pData.rotationPools = [];
    pData.rotationPools.forEach(normalizeRotationPool);
    const baibaiInfo = detectBaiBaiPresetGroups(presetName, state.prompts);
    const lockedSet = new Set(pData.lockedIds || []);

    const wrap = DOC.createElement('div');
    wrap.id = 'nnpr-rotation-modal';
    wrap.className = 'nnpr-submodal-mask';
    wrap.style.zIndex = '2147483000';
    const renderInner = () => {
      const pools = pData.rotationPools;
      let cur = pools.find((pl) => pl.id === state.activeRotationPoolId) || pools[0] || null;
      if (cur) { normalizeRotationPool(cur); state.activeRotationPoolId = cur.id; }
      const curSet = new Set(cur?.promptIds || []);
      const validPrompts = state.prompts.filter((p) => !isPlaceholderPrompt(p));
      wrap.innerHTML = `
        <div class="nnpr-subdialog" style="width:100%;max-width:480px;max-height:84dvh;overflow-y:auto;padding:14px;display:block;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <strong>🎡 管理轮换池 2.0（小剧场盲盒池）</strong>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-rot="close">关闭</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
            ${pools.map((pl) => `<button type="button" class="nnpr-btn nnpr-btn-sm ${cur && cur.id === pl.id ? 'nnpr-btn-primary' : ''}" data-rot="select" data-id="${escapeHtml(pl.id)}">${escapeHtml(pl.name)} (${(pl.promptIds || []).length})</button>`).join('')}
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-rot="new">＋ 新建池</button>
          </div>
          ${
            cur
              ? `
                <div style="display:flex;gap:6px;align-items:center;margin-bottom:8px;flex-wrap:wrap;">
                  <input type="text" class="nnpr-input" id="nnpr-rot-name" value="${escapeHtml(cur.name)}" style="flex:1;min-width:120px;" />
                  <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-rot="del">删池</button>
                </div>
                <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:8px;font-size:12px;">
                  <span>每次开：${[1, 2, 3].map((n) => `<button type="button" class="nnpr-btn nnpr-btn-sm ${cur.pickCount === n ? 'nnpr-btn-primary' : ''}" data-rot="pick-count" data-val="${n}" style="padding:2px 7px;">${n}</button>`).join(' ')}</span>
                  <label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" id="nnpr-rot-excl" ${cur.exclusive ? 'checked' : ''} /> 上限互斥</label>
                  <label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" id="nnpr-rot-norep" ${cur.noRepeat ? 'checked' : ''} /> 🎟️ 不放回抽签</label>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-rot="reset-used" style="font-size:11px;">🔄 重置本轮(${cur.usedIds.length})</button>
                </div>
                ${
                  baibaiInfo.groups.length > 0
                    ? `<div style="display:flex;gap:6px;margin-bottom:10px;align-items:center;">
                        <select class="nnpr-select" id="nnpr-rot-bb-sel" style="flex:1;">
                          <option value="">— 选择柏宝箱分组一键过滤导入 —</option>
                          ${baibaiInfo.groups.map((g) => `<option value="${escapeHtml(g.id)}">📁 ${escapeHtml(g.name)} (${g.promptIds.length}条)</option>`).join('')}
                        </select>
                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-rot="import-bb">📥 导入</button>
                      </div>`
                    : ''
                }
                <div style="font-size:11.5px;opacity:0.75;margin-bottom:6px;">已勾选 ${curSet.size} 条（导入自动过滤占位条、空白条、短分隔装饰条与锁定条）</div>
                <div style="max-height:36vh;overflow:auto;display:flex;flex-direction:column;gap:4px;">
                  ${validPrompts.map((p) => {
                    const id = getPromptId(p);
                    const checked = curSet.has(id);
                    return `<label style="display:flex;align-items:center;gap:8px;padding:5px 8px;border-radius:8px;background:rgba(128,128,150,0.08);font-size:12.5px;">
                      <input type="checkbox" data-rot-pid="${escapeHtml(id)}" ${checked ? 'checked' : ''} />
                      <span style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${lockedSet.has(id) ? '🔒 ' : ''}${escapeHtml(p.name || id)}</span>
                    </label>`;
                  }).join('')}
                </div>
              `
              : `<div class="nnpr-empty">点「＋ 新建池」创建你的第一个小剧场轮换池吧～</div>`
          }
        </div>
      `;
    };
    renderInner();
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) { saveStore(); wrap.remove(); renderModalContent(true); return; }
      const btn = e.target.closest('[data-rot]');
      if (!btn) return;
      const act = btn.dataset.rot;
      const cur = pData.rotationPools.find((pl) => pl.id === state.activeRotationPoolId);
      if (act === 'close') { saveStore(); wrap.remove(); renderModalContent(true); }
      else if (act === 'select') { state.activeRotationPoolId = btn.dataset.id; renderInner(); }
      else if (act === 'new') {
        const name = WIN.prompt('输入新轮换池名称（例如：小剧场盲盒）', '小剧场盲盒');
        if (!name || !name.trim()) return;
        const id = 'pool_' + Date.now().toString(36);
        pData.rotationPools.push(normalizeRotationPool({ id, name: name.trim(), promptIds: [], pickCount: 1, exclusive: true, noRepeat: true }));
        state.activeRotationPoolId = id;
        saveStore();
        renderInner();
      } else if (act === 'del') {
        if (!WIN.confirm('确定删除当前轮换池吗？（不会删除预设条目）')) return;
        pData.rotationPools = pData.rotationPools.filter((pl) => pl.id !== state.activeRotationPoolId);
        state.activeRotationPoolId = pData.rotationPools[0]?.id || '';
        saveStore();
        renderInner();
      } else if (act === 'pick-count' && cur) {
        cur.pickCount = Number(btn.dataset.val) || 1;
        saveStore();
        renderInner();
      } else if (act === 'reset-used' && cur) {
        cur.usedIds = [];
        saveStore();
        notify('已重置本轮抽签记录', 'success');
        renderInner();
      } else if (act === 'import-bb' && cur) {
        const sel = wrap.querySelector('#nnpr-rot-bb-sel');
        const gid = sel?.value || '';
        const grp = baibaiInfo.groups.find((g) => g.id === gid);
        if (!grp) return;
        const curSet = new Set(cur.promptIds || []);
        let added = 0;
        let filteredOut = 0;
        grp.promptIds.forEach((pid) => {
          const p = state.prompts.find((x) => getPromptId(x) === pid);
          if (!p || isPlaceholderPrompt(p) || lockedSet.has(pid) || isDecorativeDividerEntry(p)) {
            filteredOut++;
            return;
          }
          if (!curSet.has(pid)) { curSet.add(pid); added++; }
        });
        cur.promptIds = Array.from(curSet);
        cur.ids = cur.promptIds;
        saveStore();
        notify(`已导入 ${added} 条小剧场（自动过滤 ${filteredOut} 条说明/分隔/锁定条）`, 'success');
        renderInner();
      }
    });
    wrap.addEventListener('change', (e) => {
      const cur = pData.rotationPools.find((pl) => pl.id === state.activeRotationPoolId);
      if (!cur) return;
      if (e.target.id === 'nnpr-rot-name') {
        cur.name = e.target.value.trim() || cur.name;
        saveStore();
        renderInner();
      } else if (e.target.id === 'nnpr-rot-excl') {
        cur.exclusive = e.target.checked;
        saveStore();
      } else if (e.target.id === 'nnpr-rot-norep') {
        cur.noRepeat = e.target.checked;
        saveStore();
      } else if (e.target.dataset?.rotPid) {
        const pid = e.target.dataset.rotPid;
        const set = new Set(cur.promptIds || []);
        if (e.target.checked) set.add(pid);
        else set.delete(pid);
        cur.promptIds = Array.from(set);
        cur.ids = cur.promptIds;
        saveStore();
        renderInner();
      }
    });
    (DOC.getElementById(ROOT_ID) || DOC.body).appendChild(wrap);
  }

  function renderPromptsTab() {
    state.promptIndexMap = new Map();
    state.promptTokenCache = new Map();
    state.prompts.forEach((p, idx) => {
      const id = getPromptId(p);
      state.promptIndexMap.set(id, idx);
      state.promptTokenCache.set(id, estimateTokens(p.content || ''));
    });
    const pData = getPresetStoreData(state.currentPreset);
    const lockedSet = new Set(pData.lockedIds);
    const q = state.promptSearch.trim().toLowerCase();
    const baibaiInfo = detectBaiBaiPresetGroups(state.currentPreset, state.prompts);

    const filtered = state.prompts.filter((p) => {
      const pid = getPromptId(p);
      if (state.promptFilter === 'on' && !p.enabled) return false;
      if (state.promptFilter === 'off' && p.enabled) return false;
      if (state.promptFilter === 'locked' && !lockedSet.has(pid)) return false;
      if (state.promptFilter === 'in_chat' && getPromptPositionInfo(p).type !== 'in_chat') return false;
      if (state.promptFilter === 'system' && !isProtectedPrompt(p)) return false;
      if (state.promptColorFilter) {
        const ct = getPromptColorTag(state.currentPreset, pid);
        if (!ct || ct.id !== state.promptColorFilter) return false;
      }
      if (q && !(p.name || '').toLowerCase().includes(q) && !(p.content || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    const stats = getPresetTokenStats(state.prompts);
    const selCount = state.batchSelectedIds.size;

    const renderBatchBar = () => {
      const bq = state.batchCopySearch.trim().toLowerCase();
      const bCandidates = state.allNames.filter((n) => !bq || n.toLowerCase().includes(bq)).slice(0, 50);
      const bTargetCount = state.batchCopyTargets.size;
      return `
        <div class="nnpr-card nnpr-batch-sticky">
          <div class="nnpr-toolbar" style="justify-content:space-between;">
            <span>已选 <b>${selCount}</b> 条</span>
            <div style="display:flex; gap:6px;">
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-select-all">全选当前</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-select-none">取消全选</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="toggle-batch-mode">退出批量</button>
            </div>
          </div>
          <div class="nnpr-toolbar">
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-op" data-op="on" ${selCount === 0 ? 'disabled' : ''}>批量开</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-op" data-op="off" ${selCount === 0 ? 'disabled' : ''}>批量关</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-op" data-op="system" ${selCount === 0 ? 'disabled' : ''}>⚙️ Sys</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-op" data-op="user" ${selCount === 0 ? 'disabled' : ''}>👤 User</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="batch-move-to" ${selCount === 0 ? 'disabled' : ''}>📍 移到指定位置</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm ${state.batchCopyOpen ? 'nnpr-btn-primary' : ''}" data-action="toggle-batch-copy" ${selCount === 0 ? 'disabled' : ''}>缝合到其他预设</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-copy-txt" ${selCount === 0 ? 'disabled' : ''}>📋 复制为 TXT</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-export-txt" ${selCount === 0 ? 'disabled' : ''}>📥 导出 .txt</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-replace-selected" ${selCount === 0 ? 'disabled' : ''}>🔁 替换所选</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="batch-send-ai" ${selCount === 0 ? 'disabled' : ''}>✨ 送去 AI 改写/拆分</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-action="batch-delete" ${selCount === 0 ? 'disabled' : ''}>批量删除</button>
          </div>
          <div class="nnpr-toolbar" style="gap:5px; align-items:center;">
            <span class="nnpr-muted" style="font-size:11.5px;">批量标色：</span>
            ${PROMPT_COLOR_TAGS.map(
              (ct) =>
                `<button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-set-color" data-color="${ct.id}" ${
                  selCount === 0 ? 'disabled' : ''
                } style="padding:3px 7px; font-size:11.5px;" title="${ct.label}">${ct.dot}</button>`
            ).join('')}
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-set-color" data-color="" ${
              selCount === 0 ? 'disabled' : ''
            } style="font-size:11.5px;">清除色标</button>
          </div>
          <div class="nnpr-toolbar">
            <button type="button" class="nnpr-btn nnpr-btn-sm ${state.batchNewFolderOpen ? 'nnpr-btn-primary' : ''}" data-action="toggle-batch-new-folder" ${
              selCount === 0 ? 'disabled' : ''
            }>📁+ 选中直接新建文件夹</button>
            ${
              (pData.folders || []).length > 0
                ? `<select class="nnpr-select" id="nnpr-batch-folder-sel" style="flex:1; min-width:120px; padding:5px 8px; font-size:12px;">
                    <option value="">移入已有文件夹...</option>
                    ${pData.folders
                      .map(
                        (f) =>
                          `<option value="${escapeHtml(f.id)}" ${state.batchMoveFolderId === f.id ? 'selected' : ''}>📁 ${escapeHtml(
                            f.name
                          )}</option>`
                      )
                      .join('')}
                    <option value="__none__" ${state.batchMoveFolderId === '__none__' ? 'selected' : ''}>📄 移出文件夹</option>
                  </select>
                  <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="batch-move-folder" ${
                    selCount === 0 || !state.batchMoveFolderId ? 'disabled' : ''
                  }>移入</button>`
                : ''
            }
          </div>
          ${
            state.batchNewFolderOpen
              ? `<div style="display:flex; flex-direction:column; gap:6px; border-top:1px dashed var(--nn-border); padding-top:8px;">
                  <input type="text" class="nnpr-input" id="nnpr-batch-new-folder-name" placeholder="输入新文件夹名称（如：文风 / 破限）..." value="${escapeHtml(
                    state.batchNewFolderName
                  )}" />
                  <div class="nnpr-toolbar" style="justify-content:space-between;">
                    <label class="nnpr-rec-item" data-action="toggle-batch-new-folder-exc">
                      <div class="nnpr-switch ${state.batchNewFolderExclusive ? 'on' : ''}"></div>
                      <span>单选互斥（多选一）</span>
                    </label>
                    <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="confirm-batch-new-folder">✅ 创建并放入 ${selCount} 条</button>
                  </div>
                </div>`
              : ''
          }
          ${
            state.batchCopyOpen
              ? `<div style="display:flex; flex-direction:column; gap:6px; border-top:1px dashed var(--nn-border); padding-top:8px;">
                  <div class="nnpr-muted">选择要按相对顺序缝合复制到的目标预设（已选 <b>${bTargetCount}</b> 个）：</div>
                  <input type="text" class="nnpr-input" id="nnpr-batch-copy-search" placeholder="搜索目标预设..." value="${escapeHtml(
                    state.batchCopySearch
                  )}" />
                  <div class="nnpr-copy-targets">
                    ${
                      bCandidates.length === 0
                        ? `<div class="nnpr-empty" style="padding:10px;">没有匹配的预设</div>`
                        : bCandidates
                            .map((pName) => {
                              const isSel = state.batchCopyTargets.has(pName);
                              return `
                                <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="toggle-batch-copy-target" data-preset="${escapeHtml(
                                pName
                              )}">
                                  <span>${isSel ? '☑' : '☐'}</span>
                                  <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(
                                    pName
                                  )}</span>
                                </div>
                              `;
                            })
                            .join('')
                    }
                  </div>
                  ${
                    bTargetCount > 0
                      ? renderBaiBaiGroupPicker(
                          'batch-copy',
                          state.batchCopyBaiBaiChoice,
                          state.batchCopyBaiBaiNewName,
                          Array.from(state.batchCopyTargets),
                          false
                        )
                      : ''
                  }
                  <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" style="width:100%;" data-action="confirm-batch-copy" ${
                    bTargetCount === 0 ? 'disabled' : ''
                  }>确认将 ${selCount} 条复制到选中的 ${bTargetCount} 个预设</button>
                </div>`
              : ''
          }
        </div>
      `;
    };

    const renderPromptRow = (p) => {
      const pid = getPromptId(p);
      const realIdx = state.promptIndexMap.has(pid) ? state.promptIndexMap.get(pid) : state.prompts.findIndex((item) => getPromptId(item) === pid);
      const roleInfo = getRoleBadgeInfo(p);
      const isLocked = lockedSet.has(pid);
      const isSettingsOpen = state.expandedSettingsIds.has(pid);
      const isPreviewOpen = state.expandedPreviewIds.has(pid);
      const isCopyOpen = state.copyPanelId === pid;
      const tokens = state.promptTokenCache.has(pid) ? state.promptTokenCache.get(pid) : estimateTokens(p.content || '');
      const isChecked = state.batchSelectedIds.has(pid);
      const isStarredInBaiBai = baibaiInfo.favorites.has(pid);
      const posTag = getPosBadgeText(p);

      if (state.batchSelectMode) {
        return `
          <div class="nnpr-row-wrap">
            <div class="nnpr-row" data-action="toggle-batch-id" data-id="${escapeHtml(pid)}" style="cursor:pointer; ${
          isChecked ? 'background: var(--nn-accent-soft);' : ''
        }">
              <div class="nnpr-row-main">
                <span style="font-size:15px;">${isChecked ? '☑' : '☐'}</span>
                <span class="nnpr-badge ${p.enabled ? 'nnpr-badge-green' : 'nnpr-badge-muted'}">${
          p.enabled ? '开' : '关'
        }</span>
                <span class="nnpr-item-name">${isStarredInBaiBai ? '⭐ ' : ''}${escapeHtml(p.name || pid)}</span>
                <span class="nnpr-badge ${roleInfo.cls}">${roleInfo.icon}</span>
                <span class="nnpr-badge nnpr-badge-muted">~${tokens}t</span>
              </div>
            </div>
          </div>
        `;
      }

      if (state.sortMode) {
        return `
          <div class="nnpr-row-wrap" data-sort-pid="${escapeHtml(pid)}" style="margin-bottom:6px;">
            <div class="nnpr-row" style="padding:7px 8px; gap:6px; align-items:center; flex-wrap:nowrap;">
              <span class="nnpr-drag-handle" data-drag-id="${escapeHtml(pid)}" title="按住上下拖动排序" style="touch-action:none; cursor:grab; padding:4px 6px; font-size:16px; opacity:0.85; user-select:none; flex-shrink:0;">☰</span>
              <div class="nnpr-row-main" style="min-width:0; flex:1; flex-wrap:nowrap; gap:6px; align-items:center;">
                <span class="nnpr-badge ${p.enabled ? 'nnpr-badge-green' : 'nnpr-badge-muted'}" style="flex-shrink:0;">${p.enabled ? '开' : '关'}</span>
                <span class="nnpr-item-name" style="flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; cursor:default;">${isLocked ? '🔒 ' : ''}${escapeHtml(p.name || pid)}</span>
              </div>
              <div style="display:inline-flex; align-items:center; gap:4px; flex-shrink:0;">
                <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="sort-move-up" data-id="${escapeHtml(pid)}" title="上移">⬆️</button>
                <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="sort-move-down" data-id="${escapeHtml(pid)}" title="下移">⬇️</button>
                <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="open-move-to-modal" data-id="${escapeHtml(pid)}" title="移到指定条目上/下方">📍</button>
              </div>
            </div>
          </div>
        `;
      }

      const isActionsOpen = state.expandedPromptActionId === pid;
      return `
        <div class="nnpr-row-wrap" data-sort-pid="${escapeHtml(pid)}" style="margin-bottom:4px;">
          <div class="nnpr-row" style="padding:7px 8px; gap:8px; align-items:center; flex-wrap:nowrap;">
            <div class="nnpr-row-main" style="min-width:0; flex:1; flex-wrap:nowrap; gap:6px; align-items:center;">
              <div class="nnpr-switch ${p.enabled ? 'on' : ''}" data-action="toggle-prompt" data-id="${escapeHtml(pid)}" style="flex-shrink:0;"></div>
              <span class="nnpr-item-name" data-action="toggle-prompt-preview" data-id="${escapeHtml(pid)}" title="点击展开预览与快速修改" style="flex:1; min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${(() => { const ct = getPromptColorTag(state.currentPreset, pid); return ct ? ct.dot + ' ' : ''; })()}${isLocked ? '🔒 ' : ''}${isPreviewOpen ? '▾ ' : ''}${isStarredInBaiBai ? '⭐ ' : ''}${escapeHtml(p.name || pid)}</span>
              ${posTag !== '相对' ? `<span class="nnpr-badge nnpr-badge-muted" style="flex-shrink:0; font-size:10px;">${escapeHtml(posTag)}</span>` : ''}
              ${tokens > 0 ? `<span class="nnpr-badge nnpr-badge-muted" style="flex-shrink:0; font-size:10px;">~${tokens}t</span>` : ''}
            </div>
            <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm ${isActionsOpen ? 'nnpr-btn-primary' : ''}" data-action="toggle-prompt-row-actions" data-id="${escapeHtml(pid)}" title="展开更多操作" style="flex-shrink:0; min-width:30px;">⋯</button>
          </div>
          ${
            isActionsOpen
              ? `<div class="nnpr-toolbar" style="margin:0; padding:6px 8px; gap:5px; flex-wrap:wrap; border-top:1px dashed rgba(128,128,150,0.22); background:rgba(128,128,150,0.05);">
                  <button type="button" class="nnpr-btn nnpr-btn-sm ${isSettingsOpen ? 'nnpr-btn-primary' : ''}" data-action="toggle-prompt-settings" data-id="${escapeHtml(pid)}">⚙ 角色深度</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm ${isLocked ? 'nnpr-btn-primary' : ''}" data-action="toggle-lock" data-id="${escapeHtml(pid)}">${isLocked ? '🔒 已锁' : '🔓 锁定'}</button>
                  <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="move-prompt-top" data-id="${escapeHtml(pid)}" ${realIdx <= 0 ? 'disabled' : ''} title="置顶">⤒</button>
                  <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="move-prompt-up" data-id="${escapeHtml(pid)}" ${realIdx <= 0 ? 'disabled' : ''} title="上移">↑</button>
                  <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="move-prompt-down" data-id="${escapeHtml(pid)}" ${realIdx >= state.prompts.length - 1 ? 'disabled' : ''} title="下移">↓</button>
                  <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="move-prompt-bottom" data-id="${escapeHtml(pid)}" ${realIdx >= state.prompts.length - 1 ? 'disabled' : ''} title="置底">⤓</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="open-move-to-modal" data-id="${escapeHtml(pid)}" title="精准移到某条目上方或下方">📍 移到…</button>
                  ${
                    !isProtectedPrompt(p)
                      ? `<button type="button" class="nnpr-btn nnpr-btn-sm" data-action="dup-below" data-id="${escapeHtml(pid)}" title="直接克隆一条副本到当前条目正下方">📄 复制条目</button>`
                      : `<button type="button" class="nnpr-btn nnpr-btn-sm" data-action="copy-text-full" data-id="${escapeHtml(pid)}">📋 复制正文</button>`
                  }
                  <button type="button" class="nnpr-btn nnpr-btn-sm ${isCopyOpen ? 'nnpr-btn-primary' : ''}" data-action="toggle-copy-panel" data-id="${escapeHtml(pid)}">📤 跨预设/文本</button>
                  ${!isPlaceholderPrompt(p) ? `<button type="button" class="nnpr-btn nnpr-btn-sm" data-action="jump-edit" data-id="${escapeHtml(pid)}">✏️ 精修</button>` : ''}
                  ${!isProtectedPrompt(p) ? `<button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-action="delete-prompt" data-id="${escapeHtml(pid)}">🗑️ 删</button>` : ''}
                  <div style="width:100%; display:flex; align-items:center; gap:5px; padding-top:4px; border-top:1px dashed rgba(128,128,150,0.18);">
                    <span style="font-size:11px; opacity:0.7;">色点标记：</span>
                    ${PROMPT_COLOR_TAGS.map((ct) => {
                      const active = getPromptColorTag(state.currentPreset, pid)?.id === ct.id;
                      return `<button type="button" class="nnpr-btn nnpr-btn-sm ${active ? 'nnpr-btn-primary' : ''}" data-action="set-prompt-color" data-id="${escapeHtml(pid)}" data-color="${ct.id}" style="padding:2px 6px; font-size:11px;" title="${ct.label}">${ct.dot}</button>`;
                    }).join('')}
                  </div>
                </div>`
              : ''
          }
          ${isPreviewOpen ? renderPromptInlinePreview(p) : ''}
          ${isSettingsOpen ? renderPromptInlineSettings(p) : ''}
          ${isCopyOpen ? renderPromptCopyPanel(p) : ''}
        </div>
      `;
    };

    const folders = pData.folders || [];
    const filteredMap = new Map(filtered.map((p) => [getPromptId(p), p]));
    const isFiltering = q.length > 0 || state.promptFilter !== 'all' || Boolean(state.promptColorFilter);

    // 选择展示模式
    let effectiveViewMode = state.store.entryViewMode;
    if (effectiveViewMode === 'baibai' && !baibaiInfo.detected) effectiveViewMode = folders.length > 0 ? 'folder' : 'flat';
    if (effectiveViewMode === 'folder' && folders.length === 0) effectiveViewMode = baibaiInfo.detected ? 'baibai' : 'flat';

    let listBodyHtml = '';
    if (effectiveViewMode === 'baibai' && baibaiInfo.detected) {
      const bbGroupedSet = new Set();
      baibaiInfo.groups.forEach((g) => g.promptIds.forEach((id) => bbGroupedSet.add(id)));
      const bbFavMembers = state.prompts.filter((p) => baibaiInfo.favorites.has(getPromptId(p)) && filteredMap.has(getPromptId(p)));

      const expandedSet = new Set(Array.isArray(pData.baibaiExpandedIds) ? pData.baibaiExpandedIds : []);
      const favCollapsed = isFiltering ? false : !expandedSet.has('__bb_fav__');
      const favBlock =
        bbFavMembers.length > 0
          ? `<div class="nnpr-section">
              <div class="nnpr-section-head" data-action="toggle-baibai-group" data-key="__bb_fav__">
                <span>${favCollapsed ? '▸' : '▾'} ⭐ 柏宝箱星标收藏（${bbFavMembers.length}）</span>
                <span class="nnpr-badge nnpr-badge-purple">只读同步</span>
              </div>
              ${
                favCollapsed
                  ? ''
                  : `<div class="nnpr-section-list">${bbFavMembers.map(renderPromptRow).join('')}</div>`
              }
            </div>`
          : '';

      const bbGroupsHtml = baibaiInfo.groups
        .map((g) => {
          const members = state.prompts.filter((p) => g.promptIds.includes(getPromptId(p)));
          const shown = members.filter((p) => filteredMap.has(getPromptId(p)));
          if (isFiltering && shown.length === 0) return '';
          const onCnt = members.filter((p) => p.enabled).length;
          const grpTok = members.reduce((s, p) => { const id = getPromptId(p); return s + (p.enabled ? (state.promptTokenCache.get(id) ?? estimateTokens(p.content || '')) : 0); }, 0);
          const collapsed = isFiltering ? false : !expandedSet.has(g.id);
          const isStitchOpen = state.bbStitchGroupId === g.id;
          let stitchPanelHtml = '';
          if (isStitchOpen) {
            const sq = state.bbStitchSearch.trim().toLowerCase();
            const candPresets = state.allNames
              .filter((n) => n !== state.currentPreset && (!sq || n.toLowerCase().includes(sq)))
              .slice(0, 60);
            const selCnt = state.bbStitchTargets.size;
            stitchPanelHtml = `
              <div style="margin:6px 0 8px; padding:10px; border-radius:11px; background:var(--nn-bg-soft); border:1px solid var(--nn-border); display:flex; flex-direction:column; gap:7px;">
                <div class="nnpr-toolbar" style="justify-content:space-between;">
                  <strong>📦 整组带文件夹缝合：「${escapeHtml(g.name)}」（共 ${members.length} 条）</strong>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="bb-stitch-close">收起</button>
                </div>
                <div class="nnpr-muted">按原顺序整块打包缝合到目标预设，连带柏宝箱文件夹一起建立或合并，绝不动采样参数。</div>
                <input type="text" class="nnpr-input" id="nnpr-bb-stitch-search" placeholder="搜索要缝入的目标预设..." value="${escapeHtml(state.bbStitchSearch)}" />
                <div class="nnpr-copy-targets" style="max-height:150px;">
                  ${
                    candPresets.length === 0
                      ? `<div class="nnpr-empty" style="padding:10px;">没有其他匹配的预设</div>`
                      : candPresets
                          .map((pName) => {
                            const isSel = state.bbStitchTargets.has(pName);
                            return `
                              <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="bb-stitch-toggle-target" data-preset="${escapeHtml(pName)}">
                                <span>${isSel ? '☑' : '☐'}</span>
                                <span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(pName)}</span>
                              </div>`;
                          })
                          .join('')
                  }
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <select class="nnpr-select" id="nnpr-bb-stitch-folder-mode" style="flex:1; min-width:170px;">
                    <option value="merge_or_create" ${state.bbStitchFolderMode === 'merge_or_create' ? 'selected' : ''}>📁 同名文件夹合并 / 无则自动新建</option>
                    <option value="force_new" ${state.bbStitchFolderMode === 'force_new' ? 'selected' : ''}>✨ 强制新建独立文件夹</option>
                  </select>
                  <select class="nnpr-select" id="nnpr-bb-stitch-dup-mode" style="flex:1; min-width:170px;">
                    <option value="skip" ${state.bbStitchDupMode === 'skip' ? 'selected' : ''}>🛡️ 自动跳过目标里已有同名条目</option>
                    <option value="keep_copy" ${state.bbStitchDupMode === 'keep_copy' ? 'selected' : ''}>📑 同名保留副本（加后缀并存）</option>
                    <option value="overwrite" ${state.bbStitchDupMode === 'overwrite' ? 'selected' : ''}>✏️ 覆盖目标里的同名条目正文</option>
                  </select>
                </div>
                ${
                  state.bbStitchFolderMode === 'force_new'
                    ? `<input type="text" class="nnpr-input" id="nnpr-bb-stitch-new-name" placeholder="输入新建文件夹名称..." value="${escapeHtml(
                        state.bbStitchNewFolderName
                      )}" />`
                    : ''
                }
                <button type="button" class="nnpr-btn nnpr-btn-primary" style="width:100%;" data-action="bb-stitch-confirm" ${
                  selCnt === 0 ? 'disabled' : ''
                }>📦 一键整组缝合到选中的 ${selCnt} 个预设</button>
              </div>`;
          }
          return `
            <div class="nnpr-section">
              <div class="nnpr-section-head" data-action="toggle-baibai-group" data-key="${escapeHtml(g.id)}">
                <span>${collapsed ? '▸' : '▾'} ✨ ${escapeHtml(g.name)}（${onCnt}/${members.length}）</span>
                <div style="display:flex; gap:5px; align-items:center;">
                  <span class="nnpr-badge nnpr-badge-muted">~${grpTok}t</span>
                  <button type="button" class="nnpr-btn nnpr-btn-sm ${isStitchOpen ? 'nnpr-btn-primary' : ''}" data-action="bb-stitch-open" data-group-id="${escapeHtml(
                    g.id
                  )}" data-group-name="${escapeHtml(g.name)}" title="将这个文件夹及里面所有条目整组缝合到其他预设">📦 整组缝合</button>
                </div>
              </div>
              ${stitchPanelHtml}
              ${collapsed ? '' : `<div class="nnpr-section-list">${shown.map(renderPromptRow).join('')}</div>`}
            </div>
          `;
        })
        .join('');

      const bbUngrouped = filtered.filter((p) => !bbGroupedSet.has(getPromptId(p)));
      listBodyHtml = `
        ${favBlock}
        ${bbGroupsHtml}
        ${
          bbUngrouped.length === 0 && !isFiltering
            ? ''
            : `<div class="nnpr-section">
                <div class="nnpr-section-head" style="cursor:default;"><span>📄 未归属分组条目（${bbUngrouped.length}）</span></div>
                <div class="nnpr-section-list">
                  ${bbUngrouped.length === 0 ? `<div class="nnpr-empty">没有符合条件的条目</div>` : bbUngrouped.map(renderPromptRow).join('')}
                </div>
              </div>`
        }
      `;
    } else if (effectiveViewMode === 'folder' && folders.length > 0) {
      const groupedIdSet = new Set();
      folders.forEach((f) => (f.ids || []).forEach((id) => groupedIdSet.add(id)));

      const foldersHtml = folders
        .map((f, fIdx) => {
          const allMembers = state.prompts.filter((p) => (f.ids || []).includes(getPromptId(p)));
          const shownMembers = allMembers.filter((p) => filteredMap.has(getPromptId(p)));
          if (isFiltering && shownMembers.length === 0) return '';
          const onCount = allMembers.filter((p) => p.enabled).length;
          const folderTokens = allMembers.reduce((sum, p) => { const id = getPromptId(p); return sum + (p.enabled ? (state.promptTokenCache.get(id) ?? estimateTokens(p.content || '')) : 0); }, 0);
          const isCollapsed = isFiltering ? false : Boolean(f.collapsed);

          return `
            <div class="nnpr-section">
              <div class="nnpr-folder-head">
                <div class="nnpr-folder-top">
                  <div class="nnpr-switch ${!f.muted ? 'on' : ''}" data-action="toggle-folder-master" data-id="${escapeHtml(
                    f.id
                  )}" title="${f.muted ? '恢复文件夹内原有开关' : '关闭整组并记住原开关'}"></div>
                  <span class="nnpr-folder-title" data-action="toggle-folder-collapse" data-id="${escapeHtml(
                    f.id
                  )}">${isCollapsed ? '▸' : '▾'} 📁 ${escapeHtml(f.name)}（${onCount}/${allMembers.length}）</span>
                </div>
                <div class="nnpr-folder-bottom">
                  <div class="nnpr-folder-meta">
                    ${f.exclusive ? `<span class="nnpr-badge nnpr-badge-purple">单选</span>` : ''}
                    ${f.muted ? `<span class="nnpr-badge nnpr-badge-muted">已记住</span>` : ''}
                    <span class="nnpr-badge nnpr-badge-muted">~${folderTokens}t</span>
                  </div>
                  <div style="display:flex; align-items:center; gap:4px;">
                    <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="folder-move-up" data-id="${escapeHtml(
                      f.id
                    )}" ${fIdx === 0 ? 'disabled' : ''} title="文件夹上移">↑</button>
                    <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="folder-move-down" data-id="${escapeHtml(
                      f.id
                    )}" ${fIdx === folders.length - 1 ? 'disabled' : ''} title="文件夹下移">↓</button>
                    <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="folder-export-text" data-id="${escapeHtml(
                      f.id
                    )}" title="复制该文件夹纯文本">📄</button>
                    <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="folder-edit" data-id="${escapeHtml(
                      f.id
                    )}">编辑</button>
                  </div>
                </div>
              </div>
              ${
                isCollapsed
                  ? ''
                  : `<div class="nnpr-section-list">
                      ${
                        shownMembers.length === 0
                          ? `<div class="nnpr-empty" style="padding:12px;">文件夹为空，点右上角「编辑」勾选条目</div>`
                          : shownMembers.map(renderPromptRow).join('')
                      }
                    </div>`
              }
            </div>
          `;
        })
        .join('');

      const ungroupedFiltered = filtered.filter((p) => !groupedIdSet.has(getPromptId(p)));
      listBodyHtml = `
        ${foldersHtml}
        ${
          ungroupedFiltered.length === 0 && !isFiltering
            ? ''
            : `<div class="nnpr-section">
                <div class="nnpr-section-head" style="cursor:default;"><span>📄 未分组条目（${ungroupedFiltered.length}）</span></div>
                <div class="nnpr-section-list">
                  ${
                    ungroupedFiltered.length === 0
                      ? `<div class="nnpr-empty">没有符合条件的条目</div>`
                      : ungroupedFiltered.map(renderPromptRow).join('')
                  }
                </div>
              </div>`
        }
      `;
    } else {
      listBodyHtml = `
        <div class="nnpr-section">
          <div class="nnpr-section-list">
            ${
              filtered.length === 0
                ? `<div class="nnpr-empty">没有符合条件的条目</div>`
                : filtered.slice(0, state.ungroupedRenderLimit).map(renderPromptRow).join('') +
                  (filtered.length > state.ungroupedRenderLimit
                    ? `<div style="text-align:center; padding:8px;"><button type="button" class="nnpr-btn nnpr-btn-sm" data-action="load-more-prompts">加载更多（剩余 ${filtered.length - state.ungroupedRenderLimit} 条）</button></div>`
                    : '')
            }
          </div>
        </div>
      `;
    }

    return `
      ${renderRotationPoolCapsule()}
      <div style="display:flex; flex-direction:column; gap:6px; margin-bottom:8px;">
        <input type="text" class="nnpr-input" id="nnpr-prompt-search" placeholder="搜索条目标题或正文..." value="${escapeHtml(
          state.promptSearch
        )}" style="width:100%; min-height:38px; font-size:14px; box-sizing:border-box;" />
        <div class="nnpr-toolbar" style="margin-bottom:0; gap:6px; flex-wrap:wrap;">
          <button type="button" class="nnpr-btn nnpr-btn-primary" data-action="new-prompt-open" style="flex:1; min-width:68px;">＋ 新建</button>
          <button type="button" class="nnpr-btn ${state.sortMode ? 'nnpr-btn-primary' : ''}" data-action="toggle-sort-mode" style="flex:1; min-width:68px;">↕️ 排序</button>
          <button type="button" class="nnpr-btn ${state.batchSelectMode ? 'nnpr-btn-primary' : ''}" data-action="toggle-batch-mode" style="flex:1; min-width:68px;">☑️ 批量</button>
          <button type="button" class="nnpr-btn ${state.promptToolbarToolsOpen ? 'nnpr-btn-primary' : ''}" data-action="toggle-prompt-tools" style="flex:1; min-width:68px;">⋯ 工具</button>
          ${
            state.lastReorderUndo && state.lastReorderUndo.presetName === state.currentPreset
              ? `<button type="button" class="nnpr-btn nnpr-btn-sm" data-action="undo-reorder" style="width:100%;">↩️ 撤销上次排序</button>`
              : ''
          }
        </div>
        ${
          state.promptToolbarToolsOpen
            ? `<div class="nnpr-toolbar" style="margin-bottom:0; gap:6px; flex-wrap:wrap; padding:6px 8px; border-radius:10px; background:rgba(128,128,150,0.08);">
                <button type="button" class="nnpr-btn nnpr-btn-sm ${state.editingFolder ? 'nnpr-btn-primary' : ''}" data-action="folder-new">📁 文件夹</button>
                <button type="button" class="nnpr-btn nnpr-btn-sm ${state.showPresetAuditBar ? 'nnpr-btn-primary' : ''}" data-action="toggle-preset-audit">🧹 体检</button>
                <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="xt-conflict-check">⚔️ 查已开冲突</button>
                <button type="button" class="nnpr-btn nnpr-btn-sm ${state.showPresetExportBar ? 'nnpr-btn-primary' : ''}" data-action="toggle-preset-export">📄 导出</button>
                <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="open-rotation-mgr">🎡 轮换池</button>
                <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="prompt-refresh">🔄 刷新</button>
              </div>`
            : ''
        }
      </div>
      ${
        state.showPresetExportBar
          ? `<div class="nnpr-card">
              <div class="nnpr-toolbar" style="justify-content:space-between;">
                <span class="nnpr-muted">将预设「${escapeHtml(state.currentPreset || '')}」的提示词整理为纯文本阅读版（不含任何 API Key）：</span>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="preset-export-copy">📋 复制纯文本</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="preset-export-txt">⬇ 下载 .txt</button>
                </div>
              </div>
            </div>`
          : ''
      }
      ${
        state.showPresetAuditBar
          ? (() => {
              const audit = computeCurrentPresetAudit();
              return `
                <div class="nnpr-card">
                  <div class="nnpr-toolbar" style="justify-content:space-between;">
                    <strong>🧹 本预设重复 / 空条目体检</strong>
                    <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="toggle-preset-audit">收起</button>
                  </div>
                  <div class="nnpr-muted">发现 <b>${audit.dupGroups.length}</b> 组完全重复条目，<b>${audit.empties.length}</b> 条空白条目（已自动排除占位符）。</div>
                  ${
                    audit.dupGroups.length === 0 && audit.empties.length === 0
                      ? `<div class="nnpr-empty" style="padding:10px;">✨ 非常干净，没有重复或空白条目！</div>`
                      : `
                        ${audit.dupGroups
                          .map(
                            (grp, gIdx) => `
                              <div class="nnpr-section">
                                <div class="nnpr-section-head" style="cursor:default;"><span>🔁 重复组 #${gIdx + 1}（共 ${grp.length} 条正文相同）</span></div>
                                <div class="nnpr-section-list">
                                  ${grp
                                    .map((item) => {
                                      const pid = getPromptId(item);
                                      return `
                                        <div class="nnpr-row-wrap"><div class="nnpr-row">
                                          <span class="nnpr-item-name" data-action="jump-edit" data-id="${escapeHtml(pid)}">${escapeHtml(
                                            item.name || pid
                                          )}</span>
                                          <div style="display:flex; gap:5px;">
                                            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="jump-edit" data-id="${escapeHtml(pid)}">看</button>
                                            ${
                                              !isProtectedPrompt(item)
                                                ? `<button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-action="delete-prompt" data-id="${escapeHtml(pid)}">删</button>`
                                                : ''
                                            }
                                          </div>
                                        </div></div>
                                      `;
                                    })
                                    .join('')}
                                </div>
                              </div>
                            `
                          )
                          .join('')}
                        ${
                          audit.empties.length > 0
                            ? `<div class="nnpr-section">
                                <div class="nnpr-section-head" style="cursor:default;"><span>⬜ 空白正文条目（${audit.empties.length}）</span></div>
                                <div class="nnpr-section-list">
                                  ${audit.empties
                                    .map((item) => {
                                      const pid = getPromptId(item);
                                      return `
                                        <div class="nnpr-row-wrap"><div class="nnpr-row">
                                          <span class="nnpr-item-name" data-action="jump-edit" data-id="${escapeHtml(pid)}">${escapeHtml(
                                            item.name || pid
                                          )}</span>
                                          <div style="display:flex; gap:5px;">
                                            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="jump-edit" data-id="${escapeHtml(pid)}">编辑</button>
                                            ${
                                              !isProtectedPrompt(item)
                                                ? `<button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-action="delete-prompt" data-id="${escapeHtml(pid)}">删</button>`
                                                : ''
                                            }
                                          </div>
                                        </div></div>
                                      `;
                                    })
                                    .join('')}
                                </div>
                              </div>`
                            : ''
                        }
                      `
                  }
                </div>
              `;
            })()
          : ''
      }
      ${state.creatingPrompt ? renderNewPromptCard() : ''}
      ${state.editingFolder ? renderFolderEditorCard() : ''}
      ${state.batchSelectMode ? renderBatchBar() : ''}
      <div class="nnpr-pills" style="align-items:center; justify-content:space-between;">
        <div class="nnpr-pills">
          ${[
            ['all', '全部'],
            ['on', '已开启'],
            ['off', '已关闭'],
            ['locked', '🔒 锁定'],
            ['in_chat', '@D 深度'],
            ['system', '🛡️ 系统/占位'],
          ]
            .map(
              ([val, label]) =>
                `<button type="button" class="nnpr-pill ${
                  state.promptFilter === val ? 'active' : ''
                }" data-action="prompt-filter" data-val="${val}">${label}</button>`
            )
            .join('')}
          ${
            folders.length > 0 || baibaiInfo.detected
              ? `<button type="button" class="nnpr-pill active" data-action="cycle-entry-view-mode" title="在文件夹 / 柏宝箱分组 / 平铺列表之间切换">${
                  effectiveViewMode === 'baibai'
                    ? `✨ 视图：${escapeHtml(baibaiInfo.sourceLabel)}`
                    : effectiveViewMode === 'folder'
                    ? '📂 视图：本地文件夹'
                    : '📄 视图：平铺列表'
                }</button>`
              : ''
          }
          ${
            (() => {
              const activeBbKeys = [
                ...baibaiInfo.groups.map((g) => g.id),
                ...(baibaiInfo.favorites && baibaiInfo.favorites.size > 0 ? ['__bb_fav__'] : []),
              ];
              const showBtn =
                (effectiveViewMode === 'baibai' && activeBbKeys.length > 0) ||
                (effectiveViewMode === 'folder' && folders.length > 0);
              if (!showBtn) return '';
              const expandedSet = new Set(Array.isArray(pData.baibaiExpandedIds) ? pData.baibaiExpandedIds : []);
              const anyExpanded =
                effectiveViewMode === 'baibai'
                  ? activeBbKeys.some((k) => expandedSet.has(k))
                  : folders.some((f) => !f.collapsed);
              return `<button type="button" class="nnpr-pill" data-action="toggle-all-groups-fold" data-expand="${anyExpanded ? '0' : '1'}" style="font-size:11px; padding:3px 8px;">${
                anyExpanded ? '📁 全折叠' : '📂 全展开'
              }</button>`;
            })()
          }
        </div>
        <span class="nnpr-badge nnpr-badge-muted" title="估算 Token（已开启 / 全部）">已开 ~${stats.enabledTokens}t / 共 ~${stats.totalTokens}t</span>
      </div>
      <div style="display:flex; gap:5px; flex-wrap:wrap; align-items:center; margin-bottom:6px;">
        <button type="button" class="nnpr-pill ${!state.promptColorFilter ? 'active' : ''}" data-action="prompt-color-filter" data-val="" style="font-size:11px; padding:3px 8px;">全部色点</button>
        ${PROMPT_COLOR_TAGS.map((ct) => `<button type="button" class="nnpr-pill ${state.promptColorFilter === ct.id ? 'active' : ''}" data-action="prompt-color-filter" data-val="${ct.id}" style="font-size:11px; padding:3px 7px;">${ct.dot} ${ct.label}</button>`).join('')}
        ${
          state.promptColorFilter
            ? `<button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="color-filter-toggle-all" data-on="1" style="font-size:11px; padding:3px 7px;">⚡ 全开此色标</button>
               <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="color-filter-toggle-all" data-on="0" style="font-size:11px; padding:3px 7px;">⚡ 全关此色标</button>`
            : ''
        }
      </div>
      ${listBodyHtml}
    `;
  }


  function renderRegexesTab() {
    if (!RX.isSupported()) {
      return `<div class="nnpr-card"><div class="nnpr-empty">当前酒馆助手版本未检测到 getTavernRegexes 接口，请升级酒馆助手后使用预设正则功能。</div></div>`;
    }
    const q = state.regexSearch.trim().toLowerCase();
    const filtered = state.regexes.filter((r) => {
      const on = isRegexEnabled(r);
      if (state.regexFilter === 'on' && !on) return false;
      if (state.regexFilter === 'off' && on) return false;
      if (
        q &&
        !getRegexName(r).toLowerCase().includes(q) &&
        !getRegexFind(r).toLowerCase().includes(q) &&
        !getRegexReplace(r).toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    const renderNewRegexCard = () => {
      const d = state.creatingRegex;
      if (!d) return '';
      return `
        <div class="nnpr-card">
          <div class="nnpr-toolbar" style="justify-content:space-between;">
            <strong>✨ 新建预设正则</strong>
            <div style="display:flex; gap:6px;">
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="regex-new-cancel">取消</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="regex-new-submit">💾 确认创建</button>
            </div>
          </div>
          <div class="nnpr-pills">
            <button type="button" class="nnpr-pill" data-action="regex-new-tpl" data-tpl="blank">空白正则</button>
            <button type="button" class="nnpr-pill" data-action="regex-new-tpl" data-tpl="hide_tag">🙈 隐藏标签（仅显示）</button>
            <button type="button" class="nnpr-pill" data-action="regex-new-tpl" data-tpl="clean_prompt">🧹 发送前清理（仅提示词）</button>
          </div>
          <input type="text" class="nnpr-input" id="nnpr-new-rx-name" placeholder="正则名称（如：隐藏思维链 / 美化状态栏）" value="${escapeHtml(d.script_name)}" />
          <input type="text" class="nnpr-input" id="nnpr-new-rx-find" placeholder="查找正则表达式（如 /<think>[\s\S]*?<\/think>/gi）" value="${escapeHtml(d.find_regex)}" />
          <textarea class="nnpr-textarea" id="nnpr-new-rx-replace" style="min-height:110px;" placeholder="替换为（留空表示删除匹配内容）...">${escapeHtml(d.replace_string)}</textarea>
          <div class="nnpr-toolbar" style="gap:12px;">
            <label class="nnpr-rec-item"><input type="checkbox" id="nnpr-new-rx-user" ${d.user_input ? 'checked' : ''} /> 用户输入</label>
            <label class="nnpr-rec-item"><input type="checkbox" id="nnpr-new-rx-ai" ${d.ai_output ? 'checked' : ''} /> AI输出</label>
            <label class="nnpr-rec-item"><input type="checkbox" id="nnpr-new-rx-slash" ${d.slash_command ? 'checked' : ''} /> 快捷命令</label>
            <label class="nnpr-rec-item"><input type="checkbox" id="nnpr-new-rx-wi" ${d.world_info ? 'checked' : ''} /> 世界书</label>
          </div>
          <div class="nnpr-toolbar" style="gap:12px;">
            <label class="nnpr-rec-item"><input type="checkbox" id="nnpr-new-rx-disp" ${d.display ? 'checked' : ''} /> 仅格式显示</label>
            <label class="nnpr-rec-item"><input type="checkbox" id="nnpr-new-rx-prompt" ${d.prompt ? 'checked' : ''} /> 仅提示词</label>
            <label class="nnpr-rec-item"><input type="checkbox" id="nnpr-new-rx-edit" ${d.run_on_edit ? 'checked' : ''} /> 编辑时运行</label>
          </div>
          <div class="nnpr-settings-grid">
            <span class="nnpr-muted">深度范围：</span>
            <input type="number" class="nnpr-input" id="nnpr-new-rx-min" value="${escapeHtml(d.min_depth)}" placeholder="最小深度(空=不限)" style="width:125px;" />
            <input type="number" class="nnpr-input" id="nnpr-new-rx-max" value="${escapeHtml(d.max_depth)}" placeholder="最大深度(空=不限)" style="width:125px;" />
          </div>
        </div>
      `;
    };

    const renderRegexBatchBar = () => {
      const selCount = state.regexBatchSelectedIds.size;
      const bq = state.regexBatchCopySearch.trim().toLowerCase();
      const bCandidates = state.allNames.filter((n) => !bq || n.toLowerCase().includes(bq)).slice(0, 50);
      const bTargetCount = state.regexBatchCopyTargets.size;
      const globalSel = state.regexBatchCopyTargets.has('__GLOBAL_REGEX__');
      return `
        <div class="nnpr-card nnpr-batch-sticky">
          <div class="nnpr-toolbar" style="justify-content:space-between;">
            <span>已选 <b>${selCount}</b> 条正则</span>
            <div style="display:flex; gap:6px;">
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="regex-batch-all">全选当前</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="regex-batch-none">取消全选</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="regex-toggle-batch">退出批量</button>
            </div>
          </div>
          <div class="nnpr-toolbar">
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="regex-batch-op" data-op="on" ${selCount === 0 ? 'disabled' : ''}>批量开</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="regex-batch-op" data-op="off" ${selCount === 0 ? 'disabled' : ''}>批量关</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm ${state.regexBatchCopyOpen ? 'nnpr-btn-primary' : ''}" data-action="regex-toggle-batch-copy" ${selCount === 0 ? 'disabled' : ''}>复制到其他预设/全局</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-action="regex-batch-del" ${selCount === 0 ? 'disabled' : ''}>批量删除</button>
          </div>
          ${
            state.regexBatchCopyOpen
              ? `<div style="display:flex; flex-direction:column; gap:6px; border-top:1px dashed var(--nn-border); padding-top:8px;">
                  <div class="nnpr-muted">选择复制目标（已选 <b>${bTargetCount}</b> 个）：</div>
                  <div class="nnpr-copy-target-item ${globalSel ? 'selected' : ''}" style="border:1px solid var(--nn-border); border-radius:8px;" data-action="regex-toggle-batch-copy-target" data-target="__GLOBAL_REGEX__">
                    <span>${globalSel ? '☑' : '☐'}</span>
                    <span>🌐 复制到酒馆「全局正则」</span>
                  </div>
                  <input type="text" class="nnpr-input" id="nnpr-rx-batch-copy-search" placeholder="搜索目标预设..." value="${escapeHtml(state.regexBatchCopySearch)}" />
                  <div class="nnpr-copy-targets">
                    ${bCandidates
                      .map((pName) => {
                        const isSel = state.regexBatchCopyTargets.has(pName);
                        return `
                          <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="regex-toggle-batch-copy-target" data-target="${escapeHtml(pName)}">
                            <span>${isSel ? '☑' : '☐'}</span>
                            <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(pName)}</span>
                          </div>
                        `;
                      })
                      .join('')}
                  </div>
                  <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" style="width:100%;" data-action="regex-confirm-batch-copy" ${
                    bTargetCount === 0 ? 'disabled' : ''
                  }>确认将 ${selCount} 条正则复制到选中的 ${bTargetCount} 个目标</button>
                </div>`
              : ''
          }
        </div>
      `;
    };

    const renderRegexCopyPanel = (rx) => {
      const rid = getRegexId(rx);
      const cq = state.regexCopyTargetSearch.trim().toLowerCase();
      const candidates = state.allNames.filter((n) => !cq || n.toLowerCase().includes(cq)).slice(0, 50);
      const selCount = state.regexCopyTargets.size;
      const globalSel = state.regexCopyTargets.has('__GLOBAL_REGEX__');
      return `
        <div class="nnpr-entry-settings">
          <div class="nnpr-toolbar" style="justify-content:space-between;">
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="regex-dup-below" data-id="${escapeHtml(rid)}">📄 复制到本条下方</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="regex-copy-text" data-id="${escapeHtml(rid)}">📋 复制纯文本</button>
            </div>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="regex-close-copy">收起</button>
          </div>
          <div class="nnpr-muted">缝合复制到其他预设或全局正则（已选 <b>${selCount}</b> 个）：</div>
          <div class="nnpr-copy-target-item ${globalSel ? 'selected' : ''}" style="border:1px solid var(--nn-border); border-radius:8px;" data-action="regex-toggle-copy-target" data-target="__GLOBAL_REGEX__">
            <span>${globalSel ? '☑' : '☐'}</span>
            <span>🌐 复制到酒馆「全局正则」</span>
          </div>
          <input type="text" class="nnpr-input" id="nnpr-rx-copy-search" placeholder="搜索目标预设..." value="${escapeHtml(state.regexCopyTargetSearch)}" />
          <div class="nnpr-copy-targets">
            ${candidates
              .map((pName) => {
                const isSel = state.regexCopyTargets.has(pName);
                return `
                  <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="regex-toggle-copy-target" data-target="${escapeHtml(pName)}">
                    <span>${isSel ? '☑' : '☐'}</span>
                    <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(pName)}</span>
                  </div>
                `;
              })
              .join('')}
          </div>
          <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" style="width:100%;" data-action="regex-confirm-copy" data-id="${escapeHtml(rid)}" ${
            selCount === 0 ? 'disabled' : ''
          }>确认复制到选中的 ${selCount} 个目标</button>
        </div>
      `;
    };

    const renderRegexEditor = (rx) => {
      const rid = getRegexId(rx);
      const d = getOrCreateRegexDraft(rx);
      return `
        <div class="nnpr-inline-drawer" style="display:flex; flex-direction:column; gap:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
            <span class="nnpr-muted">🧩 编辑预设正则</span>
            <div style="display:flex; gap:6px;">
              <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="regex-save" data-id="${escapeHtml(rid)}">💾 保存正则</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="regex-toggle-edit" data-id="${escapeHtml(rid)}">收起</button>
            </div>
          </div>
          <input type="text" class="nnpr-input nnpr-rx-field" data-id="${escapeHtml(rid)}" data-field="script_name" value="${escapeHtml(d.script_name)}" placeholder="正则名称" />
          <input type="text" class="nnpr-input nnpr-rx-field" data-id="${escapeHtml(rid)}" data-field="find_regex" value="${escapeHtml(d.find_regex)}" placeholder="查找正则表达式" />
          <textarea class="nnpr-textarea nnpr-rx-field" data-id="${escapeHtml(rid)}" data-field="replace_string" style="min-height:110px; font-size:12.5px;" placeholder="替换为（留空即删除）...">${escapeHtml(d.replace_string)}</textarea>
          <div class="nnpr-toolbar" style="gap:12px;">
            <label class="nnpr-rec-item"><input type="checkbox" class="nnpr-rx-chk" data-id="${escapeHtml(rid)}" data-field="user_input" ${d.user_input ? 'checked' : ''} /> 用户输入</label>
            <label class="nnpr-rec-item"><input type="checkbox" class="nnpr-rx-chk" data-id="${escapeHtml(rid)}" data-field="ai_output" ${d.ai_output ? 'checked' : ''} /> AI输出</label>
            <label class="nnpr-rec-item"><input type="checkbox" class="nnpr-rx-chk" data-id="${escapeHtml(rid)}" data-field="slash_command" ${d.slash_command ? 'checked' : ''} /> 快捷命令</label>
            <label class="nnpr-rec-item"><input type="checkbox" class="nnpr-rx-chk" data-id="${escapeHtml(rid)}" data-field="world_info" ${d.world_info ? 'checked' : ''} /> 世界书</label>
          </div>
          <div class="nnpr-toolbar" style="gap:12px;">
            <label class="nnpr-rec-item"><input type="checkbox" class="nnpr-rx-chk" data-id="${escapeHtml(rid)}" data-field="display" ${d.display ? 'checked' : ''} /> 仅格式显示</label>
            <label class="nnpr-rec-item"><input type="checkbox" class="nnpr-rx-chk" data-id="${escapeHtml(rid)}" data-field="prompt" ${d.prompt ? 'checked' : ''} /> 仅提示词</label>
            <label class="nnpr-rec-item"><input type="checkbox" class="nnpr-rx-chk" data-id="${escapeHtml(rid)}" data-field="run_on_edit" ${d.run_on_edit ? 'checked' : ''} /> 编辑时运行</label>
          </div>
          <div class="nnpr-settings-grid">
            <span class="nnpr-muted">深度：</span>
            <input type="number" class="nnpr-input nnpr-rx-field" data-id="${escapeHtml(rid)}" data-field="min_depth" value="${escapeHtml(d.min_depth)}" placeholder="最小深度" style="width:95px;" />
            <input type="number" class="nnpr-input nnpr-rx-field" data-id="${escapeHtml(rid)}" data-field="max_depth" value="${escapeHtml(d.max_depth)}" placeholder="最大深度" style="width:95px;" />
          </div>
        </div>
      `;
    };

    const renderRegexRow = (rx) => {
      const rid = getRegexId(rx);
      const realIdx = state.regexes.findIndex((x) => getRegexId(x) === rid);
      const on = isRegexEnabled(rx);
      const dst = getRegexDestination(rx);
      const isExp = state.expandedRegexIds.has(rid);
      const isCopy = state.regexCopyPanelId === rid;
      const isChecked = state.regexBatchSelectedIds.has(rid);

      if (state.regexBatchMode) {
        return `
          <div class="nnpr-row-wrap">
            <div class="nnpr-row" data-action="regex-toggle-batch-id" data-id="${escapeHtml(rid)}" style="cursor:pointer; ${
          isChecked ? 'background: var(--nn-accent-soft);' : ''
        }">
              <div class="nnpr-row-main">
                <span style="font-size:15px;">${isChecked ? '☑' : '☐'}</span>
                <span class="nnpr-badge ${on ? 'nnpr-badge-green' : 'nnpr-badge-muted'}">${on ? '开' : '关'}</span>
                <span class="nnpr-item-name">${escapeHtml(getRegexName(rx))}</span>
              </div>
            </div>
          </div>
        `;
      }

      return `
        <div class="nnpr-row-wrap">
          <div class="nnpr-row">
            <div class="nnpr-row-main">
              <div class="nnpr-switch ${on ? 'on' : ''}" data-action="regex-toggle" data-id="${escapeHtml(rid)}"></div>
              <span class="nnpr-item-name" data-action="regex-toggle-edit" data-id="${escapeHtml(rid)}" title="点击展开编辑正则">${
        isExp ? '▾ ' : ''
      }${escapeHtml(getRegexName(rx))}</span>
              ${dst.display ? `<span class="nnpr-badge nnpr-badge-blue">显示</span>` : ''}
              ${dst.prompt ? `<span class="nnpr-badge nnpr-badge-purple">提示词</span>` : ''}
            </div>
            <div class="nnpr-row-actions">
              <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="regex-move-top" data-id="${escapeHtml(rid)}" ${realIdx <= 0 ? 'disabled' : ''} title="置顶">⤒</button>
              <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="regex-move-up" data-id="${escapeHtml(rid)}" ${realIdx <= 0 ? 'disabled' : ''} title="上移">↑</button>
              <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="regex-move-down" data-id="${escapeHtml(rid)}" ${realIdx >= state.regexes.length - 1 ? 'disabled' : ''} title="下移">↓</button>
              <button type="button" class="nnpr-btn nnpr-btn-icon nnpr-btn-sm" data-action="regex-move-bottom" data-id="${escapeHtml(rid)}" ${realIdx >= state.regexes.length - 1 ? 'disabled' : ''} title="置底">⤓</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm ${isExp ? 'nnpr-btn-primary' : ''}" data-action="regex-toggle-edit" data-id="${escapeHtml(rid)}">改</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm ${isCopy ? 'nnpr-btn-primary' : ''}" data-action="regex-toggle-copy" data-id="${escapeHtml(rid)}">复制</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-action="regex-delete" data-id="${escapeHtml(rid)}">删</button>
            </div>
          </div>
          ${isExp ? renderRegexEditor(rx) : ''}
          ${isCopy ? renderRegexCopyPanel(rx) : ''}
        </div>
      `;
    };

    return `
      <div class="nnpr-toolbar">
        <input type="text" class="nnpr-input" id="nnpr-regex-search" placeholder="搜索正则名称、查找式或替换内容..." value="${escapeHtml(
          state.regexSearch
        )}" style="flex:1;" />
        <button type="button" class="nnpr-btn nnpr-btn-primary" data-action="regex-new-open">＋ 新建正则</button>
        <button type="button" class="nnpr-btn ${state.regexBatchMode ? 'nnpr-btn-primary' : ''}" data-action="regex-toggle-batch">☑️ 批量</button>
        <button type="button" class="nnpr-btn" data-action="prompt-refresh">刷新</button>
      </div>
      ${state.creatingRegex ? renderNewRegexCard() : ''}
      ${state.regexBatchMode ? renderRegexBatchBar() : ''}
      <div class="nnpr-pills">
        ${[
          ['all', `全部 (${state.regexes.length})`],
          ['on', '已开启'],
          ['off', '已关闭'],
        ]
          .map(
            ([val, label]) =>
              `<button type="button" class="nnpr-pill ${
                state.regexFilter === val ? 'active' : ''
              }" data-action="regex-filter" data-val="${val}">${label}</button>`
          )
          .join('')}
      </div>
      <div class="nnpr-section">
        <div class="nnpr-section-list">
          ${
            filtered.length === 0
              ? `<div class="nnpr-empty">${state.regexes.length === 0 ? '该预设暂未绑定任何预设正则，可点上方「＋ 新建正则」或从其他预设复制过来～' : '没有匹配的预设正则'}</div>`
              : filtered.map(renderRegexRow).join('')
          }
        </div>
      </div>
    `;
  }

  function renderReplaceTab() {
    const sub = state.replaceSubTab;
    return `
      <div class="nnpr-pills">
        <button type="button" class="nnpr-pill ${sub === 'single' ? 'active' : ''}" data-action="replace-sub" data-val="single">单条编辑 / 覆写</button>
        <button type="button" class="nnpr-pill ${sub === 'batch' ? 'active' : ''}" data-action="replace-sub" data-val="batch">预设内批量替换</button>
      </div>
      ${sub === 'single' ? renderSingleReplace() : renderBatchReplace()}
    `;
  }

  function renderSingleReplace() {
    const editablePrompts = state.prompts.filter((p) => !isPlaceholderPrompt(p));
    if (editablePrompts.length === 0) {
      return `<div class="nnpr-card"><div class="nnpr-empty">当前预设没有可编辑正文的条目</div></div>`;
    }
    const isFocus = Boolean(state.singleFocusMode);
    return `
      <div class="nnpr-card">
        ${
          !isFocus
            ? `<select class="nnpr-select" id="nnpr-single-select">
                ${editablePrompts
                  .map((p) => {
                    const pid = getPromptId(p);
                    return `<option value="${escapeHtml(pid)}" ${pid === state.selectedPromptId ? 'selected' : ''}>${
                      p.enabled ? '[开] ' : '[关] '
                    }${escapeHtml(p.name || pid)}</option>`;
                  })
                  .join('')}
              </select>
              <input type="text" class="nnpr-input" id="nnpr-single-name" value="${escapeHtml(state.singleDraftName)}" placeholder="条目标题" />`
            : ''
        }
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
          <span class="nnpr-muted">${isFocus ? `✍️ 放大精修：${escapeHtml(state.singleDraftName || '未命名')}` : '正文快捷编辑'}</span>
          <div style="display:flex; gap:5px;">
            ${
              !isFocus
                ? `<button type="button" class="nnpr-btn nnpr-btn-sm ${
                    state.singleFindOpen ? 'nnpr-btn-primary' : ''
                  }" data-action="toggle-single-find">🔎 仅本条替换</button>`
                : ''
            }
            <button type="button" class="nnpr-btn nnpr-btn-sm ${isFocus ? 'nnpr-btn-primary' : ''}" data-action="toggle-single-focus">${
              isFocus ? '↙️ 退出放大' : '⛶ 放大精修'
            }</button>
          </div>
        </div>
        ${
          !isFocus && state.singleFindOpen
            ? `<div class="nnpr-inline-drawer" style="display:flex; flex-direction:column; gap:6px; margin-top:0;">
                ${renderQuickReplaceCapsules('single')}
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <input type="text" class="nnpr-input" id="nnpr-single-find" placeholder="查找本条内容..." value="${escapeHtml(
                    state.singleFindText
                  )}" style="flex:1; min-width:120px;" />
                  <input type="text" class="nnpr-input" id="nnpr-single-replace" placeholder="替换为（留空即删除）..." value="${escapeHtml(
                    state.singleReplaceText
                  )}" style="flex:1; min-width:120px;" />
                </div>
                <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap; font-size:11.5px;">
                  <label class="nnpr-muted" style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
                    <input type="checkbox" id="nnpr-single-skip-macros" ${state.singleSkipMacros !== false ? 'checked' : ''} /> 🛡️ 跳过已有宏 {{...}}
                  </label>
                  <label class="nnpr-muted" style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
                    <input type="checkbox" id="nnpr-single-whole-word" ${state.singleWholeWord !== false ? 'checked' : ''} /> 🔤 英文整词防误伤
                  </label>
                  <label class="nnpr-muted" style="display:inline-flex; align-items:center; gap:4px; cursor:pointer;">
                    <input type="checkbox" id="nnpr-single-find-case" ${state.singleFindCase ? 'checked' : ''} /> 区分大小写
                  </label>
                </div>
                <div style="display:flex; justify-content:flex-end; align-items:center; gap:8px;">
                  <span class="nnpr-muted" id="nnpr-single-find-count">${
                    state.singleFindText
                      ? `匹配 ${countSingleFindMatches(
                          state.singleDraftContent,
                          state.singleFindText,
                          state.singleFindCase,
                          state.singleSkipMacros,
                          state.singleWholeWord
                        )} 处`
                      : '输入查找词'
                  }</span>
                  <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="single-replace-run">⚡ 替换本条</button>
                </div>
              </div>`
            : ''
        }
        ${renderSnippetBar('nnpr-single-textarea')}
        <textarea class="nnpr-textarea ${isFocus ? 'is-focus' : ''}" id="nnpr-single-textarea" placeholder="编辑或粘贴新的提示词正文...">${escapeHtml(
          state.singleDraftContent
        )}</textarea>
        <div class="nnpr-muted" id="nnpr-single-token-info">约 ${(state.singleDraftContent || '').length} 字 / ~${estimateTokens(
          state.singleDraftContent
        )} tokens</div>
        <div class="nnpr-toolbar" style="justify-content:space-between;">
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${
              !isFocus
                ? `<button type="button" class="nnpr-btn nnpr-btn-danger" data-action="single-clear">清空正文</button>
                  ${
                    state.lastSavedSnapshots[`${state.currentPreset}:${state.selectedPromptId}`]
                      ? `<button type="button" class="nnpr-btn" data-action="single-undo">↩️ 撤回上一版</button>`
                      : ''
                  }
                  <button type="button" class="nnpr-btn" data-action="single-copy-text">📋 复制正文</button>`
                : `<button type="button" class="nnpr-btn" data-action="toggle-single-focus">↙️ 退出放大</button>`
            }
          </div>
          <button type="button" class="nnpr-btn nnpr-btn-primary" data-action="single-save">💾 保存覆盖</button>
        </div>
      </div>
    `;
  }

  function renderQuickReplaceCapsules(targetKind) {
    const pairs = [
      ['u', '{{user}}'],
      ['user', '{{user}}'],
      ['c', '{{char}}'],
      ['char', '{{char}}'],
      ['{{char}}', 'char'],
      ['{{char}}', '角色'],
      ['{{user}}', '你'],
    ];
    return `<div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:6px;">
      ${pairs.map(([f, r]) => `<button type="button" class="nnpr-btn nnpr-btn-sm" data-action="quick-replace-fill" data-kind="${targetKind}" data-find="${escapeHtml(f)}" data-rep="${escapeHtml(r)}" style="font-size:11px; padding:3px 7px;">${escapeHtml(f)} → ${escapeHtml(r)}</button>`).join('')}
    </div>`;
  }

  function renderBatchReplace() {
    const preview = state.batchPreview;
    const baibaiInfo = detectBaiBaiPresetGroups(state.currentPreset, state.prompts);
    const pData = getPresetStoreData(state.currentPreset);
    const localFolders = pData.folders || [];
    const selSet = state.batchReplaceSelectedIds instanceof Set ? state.batchReplaceSelectedIds : new Set();
    const selCount = preview ? preview.entries.filter((x) => selSet.has(x.id)).length : 0;
    const canUndo = state.batchReplaceUndo && state.batchReplaceUndo.preset === state.currentPreset;
    return `
      <div class="nnpr-card">
        ${renderQuickReplaceCapsules('batch')}
        <input type="text" class="nnpr-input" id="nnpr-batch-find" placeholder="查找内容..." value="${escapeHtml(state.batchFind)}" />
        <input type="text" class="nnpr-input" id="nnpr-batch-replace" placeholder="替换为（留空表示删除）..." value="${escapeHtml(state.batchReplace)}" />
        <div class="nnpr-toolbar">
          <select class="nnpr-select" id="nnpr-batch-scope" style="width:auto; max-width:100%;">
            <option value="all" ${state.batchScope === 'all' ? 'selected' : ''}>全部条目</option>
            <option value="on" ${state.batchScope === 'on' ? 'selected' : ''}>仅已开启</option>
            <option value="off" ${state.batchScope === 'off' ? 'selected' : ''}>仅已关闭</option>
            ${baibaiInfo.groups.map((g) => `<option value="bb:${escapeHtml(g.id)}" ${state.batchScope === 'bb:' + g.id ? 'selected' : ''}>📁 柏宝箱：${escapeHtml(g.name)}</option>`).join('')}
            ${localFolders.map((f) => `<option value="fd:${escapeHtml(f.id)}" ${state.batchScope === 'fd:' + f.id ? 'selected' : ''}>📂 文件夹：${escapeHtml(f.name)}</option>`).join('')}
          </select>
          <label style="display:inline-flex; align-items:center; gap:5px; font-size:12px;">
            <input type="checkbox" id="nnpr-batch-skip-macros" ${state.batchSkipMacros !== false ? 'checked' : ''} /> 🛡️ 跳过已有宏 {{...}}
          </label>
          <label style="display:inline-flex; align-items:center; gap:5px; font-size:12px;">
            <input type="checkbox" id="nnpr-batch-whole-word" ${state.batchWholeWord !== false ? 'checked' : ''} /> 🔤 英文整词防误伤
          </label>
          <label style="display:inline-flex; align-items:center; gap:5px; font-size:12px;">
            <input type="checkbox" id="nnpr-batch-case" ${state.batchCaseSensitive ? 'checked' : ''} /> 区分大小写
          </label>
        </div>
        <div class="nnpr-toolbar">
          <button type="button" class="nnpr-btn" data-action="batch-preview">🔍 预览命中</button>
          <button type="button" class="nnpr-btn nnpr-btn-primary" data-action="batch-run" ${!preview || selCount === 0 ? 'disabled' : ''}>确认替换 (${selCount})</button>
          ${canUndo ? `<button type="button" class="nnpr-btn" data-action="batch-undo">↩️ 撤回上次</button>` : ''}
        </div>
      </div>
      ${
        preview
          ? `<div class="nnpr-card">
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                <span>共命中 <b>${preview.entries.length}</b> 条，合计 <b>${preview.totalMatches}</b> 处（已勾 ${selCount} 条）</span>
                <div style="display:flex; gap:5px;">
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-sel-all">全选</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="batch-sel-none">取消</button>
                </div>
              </div>
              ${
                preview.entries.length === 0
                  ? `<div class="nnpr-muted">无匹配内容</div>`
                  : `<div class="nnpr-section"><div class="nnpr-section-list">
                      ${preview.entries
                        .map(
                          (item) =>
                            `<div class="nnpr-row-wrap"><label class="nnpr-row" style="cursor:pointer;">
                              <span style="display:inline-flex; align-items:center; gap:7px; flex:1; min-width:0;">
                                <input type="checkbox" data-action="batch-toggle-id" data-id="${escapeHtml(item.id)}" ${selSet.has(item.id) ? 'checked' : ''} />
                                <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(item.name)}</span>
                              </span>
                              <span class="nnpr-badge">${item.count} 处</span>
                            </label></div>`
                        )
                        .join('')}
                    </div></div>`
              }
            </div>`
          : ''
      }
    `;
  }

  function renderCrossView() {
    const tab = state.crossTab;
    const pool = getActiveScanPool();
    const cfg = state.store.scanConfig;
    const modeName = cfg.mode === 'whitelist' ? '仅扫白名单' : cfg.mode === 'blacklist' ? '排除黑名单' : '全部预设';

    const renderScopeSub = () => {
      const q = state.crossScopeSearch.trim().toLowerCase();
      const list = state.allNames.filter((n) => !q || n.toLowerCase().includes(q)).slice(0, 60);
      const activeList = cfg.mode === 'blacklist' ? cfg.blacklist : cfg.whitelist;
      const activeSet = new Set(activeList);

      return `
        <div class="nnpr-card">
          <strong>扫描名单模式（永久保存）</strong>
          <div class="nnpr-pills">
            <button type="button" class="nnpr-pill ${cfg.mode === 'whitelist' ? 'active' : ''}" data-action="cross-mode" data-val="whitelist">✅ 只扫白名单 (${cfg.whitelist.length})</button>
            <button type="button" class="nnpr-pill ${cfg.mode === 'blacklist' ? 'active' : ''}" data-action="cross-mode" data-val="blacklist">🚫 排除黑名单 (${cfg.blacklist.length})</button>
            <button type="button" class="nnpr-pill ${cfg.mode === 'all' ? 'active' : ''}" data-action="cross-mode" data-val="all">📚 全部 (${state.allNames.length})</button>
          </div>
          <div class="nnpr-muted">当前生效范围：<b>${modeName}</b>，共 <b>${pool.length}</b> 个预设参与跨预设缝合与批量替换。</div>
          ${
            cfg.mode === 'all'
              ? ''
              : `<div class="nnpr-toolbar">
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-import-fav">＋ 导入常用收藏</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-action="cross-clear-list">清空当前名单</button>
                </div>
                <input type="text" class="nnpr-input" id="nnpr-cross-scope-search" placeholder="搜索预设加入${
                  cfg.mode === 'whitelist' ? '白名单' : '黑名单'
                }..." value="${escapeHtml(state.crossScopeSearch)}" />
                <div class="nnpr-copy-targets" style="max-height:260px;">
                  ${list
                    .map((pName) => {
                      const isSel = activeSet.has(pName);
                      return `
                        <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="cross-toggle-scope-preset" data-preset="${escapeHtml(
                        pName
                      )}">
                          <span>${isSel ? '☑' : '☐'}</span>
                          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(
                            pName
                          )}</span>
                        </div>
                      `;
                    })
                    .join('')}
                </div>`
          }
        </div>
      `;
    };

    const renderCompareSub = () => {
      const selectable = pool.length > 0 ? pool : state.allNames;
      const q = state.crossCompareSearch.trim().toLowerCase();
      const targetCandidates = selectable
        .filter((n) => n !== state.crossRefPreset && (!q || n.toLowerCase().includes(q)))
        .slice(0, 50);
      const res = state.crossCompareResult;

      return `
        <div class="nnpr-card">
          <div class="nnpr-muted">先选 1 个「参考预设」，再勾要对比的目标预设（只比对和缝合提示词条目，绝不动温度/Top P 等采样参数）。</div>
          <select class="nnpr-select" id="nnpr-cross-ref-select">
            ${selectable
              .map(
                (n) =>
                  `<option value="${escapeHtml(n)}" ${n === state.crossRefPreset ? 'selected' : ''}>📌 参考预设：${escapeHtml(
                    n
                  )}</option>`
              )
              .join('')}
          </select>
          <div class="nnpr-toolbar" style="justify-content:space-between;">
            <span class="nnpr-muted">已勾 <b>${state.crossCompareTargets.size}</b> 个对比预设</span>
            <div style="display:flex; gap:6px;">
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-cmp-all">全选范围</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-cmp-none">清空</button>
            </div>
          </div>
          <input type="text" class="nnpr-input" id="nnpr-cross-cmp-search" placeholder="筛选对比预设..." value="${escapeHtml(
            state.crossCompareSearch
          )}" />
          <div class="nnpr-copy-targets" data-scroll-key="cross-cmp-targets" style="max-height:150px;">
            ${
              targetCandidates.length === 0
                ? `<div class="nnpr-empty" style="padding:10px;">没有可选的对比预设</div>`
                : targetCandidates
                    .map((n) => {
                      const isSel = state.crossCompareTargets.has(n);
                      return `
                        <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="cross-toggle-cmp-preset" data-preset="${escapeHtml(
                        n
                      )}">
                          <span>${isSel ? '☑' : '☐'}</span>
                          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(n)}</span>
                        </div>
                      `;
                    })
                    .join('')
            }
          </div>
          <button type="button" class="nnpr-btn nnpr-btn-primary" style="width:100%;" data-action="cross-run-compare" ${
            state.crossCompareLoading ? 'disabled' : ''
          }>${state.crossCompareLoading ? escapeHtml(state.crossCompareProgress || '对比中...') : '🧵 开始对比缝合体检'}</button>
        </div>
        ${
          res
            ? (() => {
                const grp = state.crossCompareGroupCollapsed || { diff: true, extra: true, missing: true };
                const selDiffCnt = res.diffs.filter((d) => state.crossCompareSelectedDiffKeys.has(d.key)).length;
                const selMissCnt = res.missingInTargets.filter((m) => state.crossCompareSelectedMissingKeys.has(m.key)).length;
                return `
              <div class="nnpr-card" style="padding:10px 12px; gap:8px;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
                  <div style="font-size:12.5px; line-height:1.5; font-weight:600;">
                    📊 对比汇总：🟢 新增 ${res.extraInTargets.length} 条 · 🔴 删掉 ${res.missingInTargets.length} 条 · 🟡 修改 ${res.diffs.length} 条 · ⚪ 未变 ${res.sameItems.length} 条
                  </div>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-swap-ref-target">⇄ 对调参考/目标</button>
                </div>
                <div class="nnpr-muted" style="font-size:11.5px;">参考（旧版）：<b>${escapeHtml(res.refPreset)}</b> → 目标（新版）：<b>${escapeHtml(res.targets.join('、'))}</b>（点下方分组标题展开，勾选后批量补充/覆盖）</div>
              </div>

              <div class="nnpr-section">
                <div class="nnpr-section-head" data-action="cross-toggle-group" data-group="diff">
                  <span>${grp.diff ? '▸' : '▾'} 🟡 内容有修改（${res.diffs.length}）</span>
                  <span class="nnpr-muted" style="font-weight:400;">${grp.diff ? '展开' : '收起'}</span>
                </div>
                ${
                  grp.diff
                    ? ''
                    : `
                      ${
                        res.diffs.length > 0
                          ? `<div class="nnpr-toolbar" style="padding:8px 10px; border-bottom:1px solid var(--nn-border); justify-content:space-between; flex-wrap:wrap;">
                              <div style="display:flex; gap:5px; flex-wrap:wrap;">
                                <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-diff-sel-all">全选本组</button>
                                <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-diff-sel-none">清空勾选</button>
                              </div>
                              <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="cross-diff-batch-overwrite" ${selDiffCnt === 0 ? 'disabled' : ''}>📥 批量覆盖已勾选（${selDiffCnt}）</button>
                            </div>`
                          : ''
                      }
                      <div class="nnpr-section-list">
                        ${
                          res.diffs.length === 0
                            ? `<div class="nnpr-empty" style="padding:12px;">没有发现内容不一致的条目，太整齐啦！</div>`
                            : res.diffs
                                .map((d) => {
                                  const expanded = state.crossExpandedDiffKeys.has(d.key);
                                  const isMerging = state.crossMergeKey === d.key;
                                  const isChecked = state.crossCompareSelectedDiffKeys.has(d.key);
                                  const rId = getPromptId(d.refEntry);
                                  const tId = getPromptId(d.targetEntry);
                                  const metaHints = getCompareMetaChangeHint(d.refEntry, d.targetEntry);
                                  return `
                                    <div class="nnpr-row-wrap" style="padding:10px 12px;">
                                      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; flex-wrap:wrap;">
                                        <div style="display:flex; align-items:flex-start; gap:8px; min-width:0; flex:1;">
                                          <button type="button" class="nnpr-btn nnpr-btn-sm" style="padding:3px 7px; flex-shrink:0;" data-action="cross-toggle-diff-chk" data-key="${escapeHtml(d.key)}" aria-label="勾选条目">${isChecked ? '☑' : '☐'}</button>
                                          <div style="min-width:0; flex:1;">
                                            <div style="font-weight:600; word-break:break-word;">${escapeHtml(d.refEntry.name || rId)}</div>
                                            <div class="nnpr-muted">对比预设：${escapeHtml(d.targetPreset)} · ${escapeHtml(d.reason)}${metaHints.length ? ` · ⚠️ ${escapeHtml(metaHints.join(' / '))}` : ''}</div>
                                          </div>
                                        </div>
                                        <div style="display:flex; gap:5px; flex-wrap:wrap;">
                                          <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="cross-open-diff-modal" data-key="${escapeHtml(d.key)}">🔍 红绿 Diff</button>
                                          <button type="button" class="nnpr-btn nnpr-btn-sm ${expanded ? 'nnpr-btn-primary' : ''}" data-action="cross-toggle-diff" data-key="${escapeHtml(d.key)}">${expanded ? '收起内联' : '🖍️ 内联'}</button>
                                          <button type="button" class="nnpr-btn nnpr-btn-sm ${isMerging ? 'nnpr-btn-primary' : ''}" data-action="cross-open-merge" data-key="${escapeHtml(d.key)}">✏️ 修改</button>
                                        </div>
                                      </div>
                                      <div class="nnpr-toolbar" style="margin-top:8px;">
                                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-sync-diff" data-dir="ref-to-target" data-key="${escapeHtml(d.key)}">参考 → 覆盖对比</button>
                                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-sync-diff" data-dir="target-to-ref" data-key="${escapeHtml(d.key)}">对比 → 覆回参考</button>
                                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-sync-meta" data-pa="${escapeHtml(d.refPreset)}" data-ia="${escapeHtml(rId)}" data-pb="${escapeHtml(d.targetPreset)}" data-ib="${escapeHtml(tId)}" title="把参考预设的开关/角色/插入位置同步到对比预设">⚙️ 同步开关/位置</button>
                                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-unify-state" data-pa="${escapeHtml(d.refPreset)}" data-ia="${escapeHtml(rId)}" data-pb="${escapeHtml(d.targetPreset)}" data-ib="${escapeHtml(tId)}" data-mode="on">全开</button>
                                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-unify-state" data-pa="${escapeHtml(d.refPreset)}" data-ia="${escapeHtml(rId)}" data-pb="${escapeHtml(d.targetPreset)}" data-ib="${escapeHtml(tId)}" data-mode="off">全关</button>
                                      </div>
                                      ${expanded || isMerging ? renderLineDiffHtml(d.refEntry.content, d.targetEntry.content) : ''}
                                      ${
                                        isMerging
                                          ? `<div style="margin-top:8px; padding-top:8px; border-top:1px dashed var(--nn-border); display:flex; flex-direction:column; gap:6px;">
                                              <div class="nnpr-toolbar" style="justify-content:space-between;">
                                                <span class="nnpr-muted">边看上方红绿差异边修改：</span>
                                                <div style="display:flex; gap:5px; flex-wrap:wrap;">
                                                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-merge-load" data-src="ref" data-key="${escapeHtml(d.key)}">载入参考</button>
                                                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-merge-load" data-src="target" data-key="${escapeHtml(d.key)}">载入对比</button>
                                                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-merge-load" data-src="concat" data-key="${escapeHtml(d.key)}">拼接两版</button>
                                                </div>
                                              </div>
                                              <textarea class="nnpr-textarea" id="nnpr-cross-merge-ta" style="min-height:140px;">${escapeHtml(state.crossMergeDraft)}</textarea>
                                              <div class="nnpr-toolbar">
                                                <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-merge-save" data-target="ref" data-key="${escapeHtml(d.key)}">存到参考预设</button>
                                                <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-merge-save" data-target="target" data-key="${escapeHtml(d.key)}">存到对比预设</button>
                                                <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="cross-merge-save" data-target="both" data-key="${escapeHtml(d.key)}">✨ 同时覆盖两边</button>
                                              </div>
                                            </div>`
                                          : ''
                                      }
                                    </div>
                                  `;
                                })
                                .join('')
                        }
                      </div>
                    `
                }
              </div>

              <div class="nnpr-section">
                <div class="nnpr-section-head" data-action="cross-toggle-group" data-group="extra">
                  <span>${grp.extra ? '▸' : '▾'} 🟢 仅目标/新版新增（${res.extraInTargets.length}）</span>
                  <span class="nnpr-muted" style="font-weight:400;">${grp.extra ? '展开' : '收起'}</span>
                </div>
                ${
                  grp.extra
                    ? ''
                    : `<div class="nnpr-section-list">
                        ${
                          res.extraInTargets.length === 0
                            ? `<div class="nnpr-empty" style="padding:12px;">目标预设没有新增的条目</div>`
                            : res.extraInTargets
                                .map((m, idx) => {
                                  const pvKey = `extra::${m.key}`;
                                  const pvOpen = state.crossComparePreviewKeys.has(pvKey);
                                  const snippet = String(m.entry.content || '').trim();
                                  return `
                                    <div class="nnpr-row-wrap">
                                      <div class="nnpr-row">
                                        <div class="nnpr-row-main" style="flex-direction:column; align-items:flex-start; gap:2px; cursor:pointer;" data-action="cross-toggle-preview" data-key="${escapeHtml(pvKey)}" title="点击展开/收起正文预览">
                                          <span class="nnpr-item-name">${pvOpen ? '▾' : '▸'} ${escapeHtml(m.entry.name || getPromptId(m.entry))}</span>
                                          <span class="nnpr-muted">来自：${escapeHtml(m.targetPreset)} · ${escapeHtml(getPosBadgeText(m.entry))} · ~${estimateTokens(snippet)}t</span>
                                        </div>
                                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-copy-missing" data-type="extra" data-idx="${idx}">按顺序补回参考</button>
                                      </div>
                                      ${
                                        pvOpen
                                          ? `<div style="margin:0 10px 8px; padding:8px 10px; border-radius:8px; background:rgba(0,0,0,0.16); border:1px dashed var(--nn-border); font-size:12px; white-space:pre-wrap; word-break:break-word; max-height:200px; overflow-y:auto;">${escapeHtml(snippet || '（空正文）')}</div>`
                                          : ''
                                      }
                                    </div>
                                  `;
                                })
                                .join('')
                        }
                      </div>`
                }
              </div>

              <div class="nnpr-section">
                <div class="nnpr-section-head" data-action="cross-toggle-group" data-group="missing">
                  <span>${grp.missing ? '▸' : '▾'} 🔴 仅参考/旧版独有（${res.missingInTargets.length}）</span>
                  <span class="nnpr-muted" style="font-weight:400;">${grp.missing ? '展开' : '收起'}</span>
                </div>
                ${
                  grp.missing
                    ? ''
                    : `
                      ${
                        res.missingInTargets.length > 0
                          ? `<div style="padding:8px 10px; border-bottom:1px solid var(--nn-border); display:flex; flex-direction:column; gap:8px;">
                              ${renderBaiBaiGroupPicker(
                                'cross-missing',
                                state.crossMissingBaiBaiChoice,
                                state.crossMissingBaiBaiNewName,
                                res.targets,
                                true
                              )}
                              <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                                <span class="nnpr-muted" style="font-size:11px; white-space:nowrap;">📍 插入位置：</span>
                                <select class="nnpr-select" id="nnpr-cross-missing-pos" style="font-size:11px; padding:4px 6px; min-height:28px; width:auto;">
                                  <option value="default" ${state.crossMissingInsertPos === 'default' ? 'selected' : ''}>默认（末尾 / 文件夹底部）</option>
                                  <option value="before" ${state.crossMissingInsertPos === 'before' ? 'selected' : ''}>插在指定条目上方</option>
                                  <option value="after" ${state.crossMissingInsertPos === 'after' ? 'selected' : ''}>插在指定条目下方</option>
                                </select>
                                ${
                                  state.crossMissingInsertPos !== 'default'
                                    ? `<select class="nnpr-select" id="nnpr-cross-missing-anchor" style="font-size:11px; padding:4px 6px; min-height:28px; flex:1; min-width:140px;">
                                        ${(state.prompts || [])
                                          .map((p, idx) => {
                                            const pid = getPromptId(p);
                                            return `<option value="${escapeHtml(pid)}" ${state.crossMissingInsertAnchorId === pid ? 'selected' : ''}>#${idx + 1} · ${escapeHtml(p.name || pid)}</option>`;
                                          })
                                          .join('')}
                                      </select>`
                                    : ''
                                }
                              </div>
                              <div class="nnpr-toolbar" style="justify-content:space-between; flex-wrap:wrap;">
                                <div style="display:flex; gap:5px; flex-wrap:wrap;">
                                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-missing-sel-all">全选本组</button>
                                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-missing-sel-none">清空勾选</button>
                                </div>
                                <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="cross-missing-batch-stitch" ${selMissCnt === 0 ? 'disabled' : ''}>📥 批量补充已勾选（${selMissCnt}）</button>
                              </div>
                            </div>`
                          : ''
                      }
                      <div class="nnpr-section-list">
                        ${
                          res.missingInTargets.length === 0
                            ? `<div class="nnpr-empty" style="padding:12px;">目标预设没有缺少参考预设里的条目</div>`
                            : res.missingInTargets
                                .map((m, idx) => {
                                  const isChecked = state.crossCompareSelectedMissingKeys.has(m.key);
                                  const pvKey = `missing::${m.key}`;
                                  const pvOpen = state.crossComparePreviewKeys.has(pvKey);
                                  const snippet = String(m.entry.content || '').trim();
                                  return `
                                    <div class="nnpr-row-wrap">
                                      <div class="nnpr-row">
                                        <button type="button" class="nnpr-btn nnpr-btn-sm" style="padding:3px 7px; flex-shrink:0;" data-action="cross-toggle-missing-chk" data-key="${escapeHtml(m.key)}" aria-label="勾选条目">${isChecked ? '☑' : '☐'}</button>
                                        <div class="nnpr-row-main" style="flex-direction:column; align-items:flex-start; gap:2px; cursor:pointer;" data-action="cross-toggle-preview" data-key="${escapeHtml(pvKey)}" title="点击展开/收起正文预览">
                                          <span class="nnpr-item-name">${pvOpen ? '▾' : '▸'} ${escapeHtml(m.entry.name || getPromptId(m.entry))}</span>
                                          <span class="nnpr-muted">缺少于：${escapeHtml(m.targetPreset)} · ${escapeHtml(getPosBadgeText(m.entry))} · ~${estimateTokens(snippet)}t</span>
                                        </div>
                                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-copy-missing" data-type="missing" data-idx="${idx}">单条补</button>
                                      </div>
                                      ${
                                        pvOpen
                                          ? `<div style="margin:0 10px 8px; padding:8px 10px; border-radius:8px; background:rgba(0,0,0,0.16); border:1px dashed var(--nn-border); font-size:12px; white-space:pre-wrap; word-break:break-word; max-height:200px; overflow-y:auto;">${escapeHtml(snippet || '（空正文）')}</div>`
                                          : ''
                                      }
                                    </div>
                                  `;
                                })
                                .join('')
                        }
                      </div>
                    `
                }
              </div>

              <div class="nnpr-section">
                <div class="nnpr-section-head" data-action="cross-toggle-same">
                  <span>${state.crossCompareSameCollapsed ? '▸' : '▾'} ⚪ 未变 / 完全相同的条目（${res.sameItems.length}）</span>
                  <span class="nnpr-muted" style="font-weight:400;">${state.crossCompareSameCollapsed ? '展开' : '收起'}</span>
                </div>
                ${
                  state.crossCompareSameCollapsed
                    ? ''
                    : `<div class="nnpr-section-list">
                        ${
                          res.sameItems.length === 0
                            ? `<div class="nnpr-empty" style="padding:12px;">暂无完全相同的条目</div>`
                            : res.sameItems
                                .map((s) => {
                                  const rId = getPromptId(s.refEntry);
                                  const tId = getPromptId(s.targetEntry);
                                  return `
                                    <div class="nnpr-row-wrap">
                                      <div class="nnpr-row">
                                        <div class="nnpr-row-main" style="flex-direction:column; align-items:flex-start; gap:2px;">
                                          <span class="nnpr-item-name" style="cursor:default;">${escapeHtml(
                                            s.refEntry.name || rId
                                          )}</span>
                                          <span class="nnpr-muted">已同步：${escapeHtml(s.targetPreset)}</span>
                                        </div>
                                        <div class="nnpr-row-actions" style="width:auto;">
                                          <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-unify-state" data-pa="${escapeHtml(
                                            s.refPreset
                                          )}" data-ia="${escapeHtml(rId)}" data-pb="${escapeHtml(s.targetPreset)}" data-ib="${escapeHtml(
                                    tId
                                  )}" data-mode="on">全开</button>
                                          <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-unify-state" data-pa="${escapeHtml(
                                            s.refPreset
                                          )}" data-ia="${escapeHtml(rId)}" data-pb="${escapeHtml(s.targetPreset)}" data-ib="${escapeHtml(
                                    tId
                                  )}" data-mode="off">全关</button>
                                          <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-sync-meta" data-pa="${escapeHtml(
                                            s.refPreset
                                          )}" data-ia="${escapeHtml(rId)}" data-pb="${escapeHtml(s.targetPreset)}" data-ib="${escapeHtml(
                                    tId
                                  )}">⚙️ 同步开关/位置</button>
                                        </div>
                                      </div>
                                    </div>
                                  `;
                                })
                                .join('')
                        }
                      </div>`
                }
              </div>
            `;
              })()
            : ''
        }
      `;
    };

    const renderCrossMigrateSub = () => {
      const allOpts = state.allNames || [];
      const rep = state.migrateReport;
      const undo = state.lastMigrationUndo;
      return `
        <div class="nnpr-card">
          <strong>🔄 旧版预设 → 新版预设 升级迁移</strong>
          <div class="nnpr-muted" style="line-height:1.5;">
            预设作者发新版时，一键把旧版的开关习惯、子预设方案与常驻锁定迁到新版：按 <b>identifier → 归一化名称</b> 匹配；<b>新版删掉的条目自动跳过并出清单提醒</b>，<b>新版新增条目 100% 保持原样不动</b>（子方案记为 keep，绝不误关）。全程 0-Token、绝不动采样参数。
          </div>
          <div style="display:flex; flex-direction:column; gap:7px;">
            <label style="font-size:12px; font-weight:600;">① 旧版预设（来源）</label>
            <select class="nnpr-select" id="nnpr-migrate-old-select">
              <option value="">— 请选择旧版预设 —</option>
              ${allOpts
                .map((n) => `<option value="${escapeHtml(n)}" ${n === state.migrateOldPreset ? 'selected' : ''}>📦 ${escapeHtml(n)}</option>`)
                .join('')}
            </select>
            <label style="font-size:12px; font-weight:600;">② 新版预设（目标）</label>
            <select class="nnpr-select" id="nnpr-migrate-new-select">
              <option value="">— 请选择新版预设 —</option>
              ${allOpts
                .map((n) => `<option value="${escapeHtml(n)}" ${n === state.migrateNewPreset ? 'selected' : ''}>✨ ${escapeHtml(n)}</option>`)
                .join('')}
            </select>
          </div>
          <div style="display:flex; flex-direction:column; gap:6px; padding:8px 10px; border-radius:10px; background:rgba(0,0,0,0.08);">
            <label style="display:flex; align-items:center; gap:6px; font-size:12.5px; cursor:pointer;">
              <input type="checkbox" id="nnpr-migrate-opt-switches" ${state.migrateOptSwitches ? 'checked' : ''} /> 同步当前条目开关状态
            </label>
            <label style="display:flex; align-items:center; gap:6px; font-size:12.5px; cursor:pointer;">
              <input type="checkbox" id="nnpr-migrate-opt-subs" ${state.migrateOptSubPresets ? 'checked' : ''} /> 迁移旧版「子预设方案（subPresets）」（同名自动加（迁移）后缀）
            </label>
            <label style="display:flex; align-items:center; gap:6px; font-size:12.5px; cursor:pointer;">
              <input type="checkbox" id="nnpr-migrate-opt-locked" ${state.migrateOptLocked ? 'checked' : ''} /> 迁移旧版「🔒 常驻锁定（lockedIds）」
            </label>
          </div>
          <div class="nnpr-toolbar" style="flex-wrap:wrap;">
            <button type="button" class="nnpr-btn nnpr-btn-primary" style="flex:1; min-width:160px;" data-action="migrate-run" ${
              state.migrateBusy || !state.migrateOldPreset || !state.migrateNewPreset || state.migrateOldPreset === state.migrateNewPreset
                ? 'disabled'
                : ''
            }>${state.migrateBusy ? '正在升级迁移...' : '🚀 一键执行升级迁移'}</button>
            ${
              undo
                ? `<button type="button" class="nnpr-btn" data-action="migrate-undo" ${state.migrateBusy ? 'disabled' : ''}>↩️ 撤销上次迁移</button>`
                : ''
            }
          </div>
        </div>
        ${
          rep
            ? `
              <div class="nnpr-card" style="gap:6px;">
                <strong>✅ 迁移报告：${escapeHtml(rep.oldPreset)} → ${escapeHtml(rep.newPreset)}</strong>
                <div class="nnpr-muted" style="line-height:1.6;">
                  • 成功匹配条目：<b>${rep.matchedCount}</b> 条（变更开关 <b>${rep.switchChangedCount}</b> 条）<br/>
                  • 迁移子预设方案：<b>${rep.migratedSubCount}</b> 套 · 迁移常驻锁定：<b>${rep.migratedLockCount}</b> 条<br/>
                  • 新版新增条目：<b>${rep.newOnlyCount}</b> 条（100% 保持原样，子方案内自动记为 keep）
                </div>
              </div>
              <div class="nnpr-section">
                <div class="nnpr-section-head" data-action="migrate-toggle-missing">
                  <span>${state.migrateMissingCollapsed ? '▸' : '▾'} ⚠️ 缺失条目清单（${rep.missingItems.length}）</span>
                  <span class="nnpr-muted" style="font-weight:400;">${state.migrateMissingCollapsed ? '展开' : '收起'}</span>
                </div>
                ${
                  state.migrateMissingCollapsed
                    ? ''
                    : `<div class="nnpr-section-list">
                        ${
                          rep.missingItems.length === 0
                            ? `<div class="nnpr-empty" style="padding:12px;">太棒啦！旧版已开启 / 被引用的条目在新版里全部找到了～</div>`
                            : rep.missingItems
                                .map(
                                  (it) => `
                                    <div class="nnpr-row-wrap" style="padding:8px 12px;">
                                      <div style="font-weight:600; font-size:12.5px;">${escapeHtml(it.name)}</div>
                                      <div class="nnpr-muted" style="font-size:11.5px;">已自动跳过 · 原用途：${escapeHtml(it.reasons.join('、'))}</div>
                                    </div>
                                  `
                                )
                                .join('')
                        }
                      </div>`
                }
              </div>
            `
            : ''
        }
      `;
    };

    const renderCrossBatchSub = () => {
      const pv = state.crossBatchPreview;
      return `
        <div class="nnpr-card">
          <div class="nnpr-muted">扫描范围：<b>${modeName}（${pool.length} 个预设）</b>，可先在「扫描名单」微调范围。</div>
          <input type="text" class="nnpr-input" id="nnpr-cross-batch-find" placeholder="跨预设查找内容..." value="${escapeHtml(
            state.crossBatchFind
          )}" />
          <input type="text" class="nnpr-input" id="nnpr-cross-batch-replace" placeholder="替换为（留空表示删除）..." value="${escapeHtml(
            state.crossBatchReplace
          )}" />
          <div class="nnpr-toolbar">
            <select class="nnpr-select" id="nnpr-cross-batch-scope" style="width:auto;">
              <option value="all" ${state.crossBatchScope === 'all' ? 'selected' : ''}>全部条目</option>
              <option value="on" ${state.crossBatchScope === 'on' ? 'selected' : ''}>仅已开启</option>
              <option value="off" ${state.crossBatchScope === 'off' ? 'selected' : ''}>仅已关闭</option>
            </select>
            <label style="display:inline-flex; align-items:center; gap:5px; font-size:12px;">
              <input type="checkbox" id="nnpr-cross-batch-skip-macros" ${state.crossBatchSkipMacros !== false ? 'checked' : ''} /> 🛡️ 跳过已有宏 {{...}}
            </label>
            <label style="display:inline-flex; align-items:center; gap:5px; font-size:12px;">
              <input type="checkbox" id="nnpr-cross-batch-whole-word" ${state.crossBatchWholeWord !== false ? 'checked' : ''} /> 🔤 英文整词防误伤
            </label>
            <label style="display:inline-flex; align-items:center; gap:5px; font-size:12px;">
              <input type="checkbox" id="nnpr-cross-batch-case" ${state.crossBatchCase ? 'checked' : ''} /> 区分大小写
            </label>
          </div>
          <div class="nnpr-toolbar">
            <button type="button" class="nnpr-btn" data-action="cross-batch-preview" ${
              state.crossBatchLoading ? 'disabled' : ''
            }>${state.crossBatchLoading ? escapeHtml(state.crossBatchProgress || '处理中...') : '🔍 扫描命中预览'}</button>
            <button type="button" class="nnpr-btn nnpr-btn-primary" data-action="cross-batch-run" ${
              state.crossBatchLoading || !pv || state.crossBatchSelectedPresets.size === 0 ? 'disabled' : ''
            }>确认替换选中的 ${state.crossBatchSelectedPresets.size} 个预设</button>
          </div>
        </div>
        ${
          pv
            ? `<div class="nnpr-card">
                <div>已扫描 <b>${pv.scannedCount}</b> 个预设，命中 <b>${pv.presets.length}</b> 个共 <b>${pv.totalMatches}</b> 处（取消勾选可跳过）：</div>
                ${
                  pv.presets.length === 0
                    ? `<div class="nnpr-empty" style="padding:12px;">没有命中任何内容</div>`
                    : `<div class="nnpr-section"><div class="nnpr-section-list">
                        ${pv.presets
                          .map((item) => {
                            const isSel = state.crossBatchSelectedPresets.has(item.preset);
                            const isExp = state.crossBatchExpandedPresets.has(item.preset);
                            const et = state.crossBatchEditTarget;
                            return `
                              <div class="nnpr-row-wrap">
                                <div class="nnpr-row" style="${isSel ? 'background: var(--nn-accent-soft);' : ''}">
                                  <div class="nnpr-row-main" data-action="cross-batch-toggle-preset" data-preset="${escapeHtml(
                                    item.preset
                                  )}" style="cursor:pointer;">
                                    <span>${isSel ? '☑' : '☐'}</span>
                                    <span class="nnpr-item-name">${escapeHtml(item.preset)}</span>
                                    <span class="nnpr-badge">${item.entries.length}条 / ${item.totalHits}处</span>
                                  </div>
                                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-batch-expand-preset" data-preset="${escapeHtml(
                                    item.preset
                                  )}">${isExp ? '收起' : '单条微调'}</button>
                                </div>
                                ${
                                  isExp
                                    ? `<div class="nnpr-entry-settings">
                                        ${item.entries
                                          .map((ent) => {
                                            const editingThis = et && et.preset === item.preset && et.id === ent.id;
                                            return `
                                              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                                                <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(
                                                  ent.name
                                                )} <span class="nnpr-muted">(${ent.count}处)</span></span>
                                                <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-batch-edit-entry" data-preset="${escapeHtml(
                                                  item.preset
                                                )}" data-id="${escapeHtml(ent.id)}">${editingThis ? '收起编辑' : '✏️ 修改'}</button>
                                              </div>
                                              ${
                                                editingThis
                                                  ? `<div style="display:flex; flex-direction:column; gap:6px; margin-top:4px;">
                                                      <textarea class="nnpr-textarea" id="nnpr-cross-batch-edit-ta" style="min-height:130px;">${escapeHtml(
                                                        et.content
                                                      )}</textarea>
                                                      <div class="nnpr-toolbar" style="justify-content:flex-end;">
                                                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-batch-edit-cancel">取消</button>
                                                        <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="cross-batch-edit-save">💾 保存此条</button>
                                                      </div>
                                                    </div>`
                                                  : ''
                                              }
                                            `;
                                          })
                                          .join('')}
                                      </div>`
                                    : ''
                                }
                              </div>
                            `;
                          })
                          .join('')}
                      </div></div>`
                }
              </div>`
            : ''
        }
      `;
    };

    const renderCrossFindSub = () => {
      const fr = state.crossFindResults;
      return `
        <div class="nnpr-card">
          <div class="nnpr-muted">在当前范围（<b>${modeName} ${pool.length} 个预设</b>）里搜标题或正文关键词，忘了哪条提示词在哪个预设里也能一秒揪出来：</div>
          <div class="nnpr-toolbar">
            <input type="text" class="nnpr-input" id="nnpr-cross-find-input" placeholder="输入关键词（如破限、文风、视角、标签）..." value="${escapeHtml(
              state.crossFindQuery
            )}" style="flex:1;" />
            <button type="button" class="nnpr-btn nnpr-btn-primary" data-action="cross-run-find" ${
              state.crossFindLoading ? 'disabled' : ''
            }>${state.crossFindLoading ? '搜索中...' : '🔎 搜索'}</button>
          </div>
          ${state.crossFindLoading ? `<div class="nnpr-muted">${escapeHtml(state.crossFindProgress)}</div>` : ''}
        </div>
        ${
          fr
            ? `<div class="nnpr-section">
                <div class="nnpr-section-head" style="cursor:default;"><span>🔎 找到 ${fr.items.length} 条（已扫 ${fr.scannedCount} 个预设）</span></div>
                <div class="nnpr-section-list">
                  ${
                    fr.items.length === 0
                      ? `<div class="nnpr-empty" style="padding:12px;">没有搜到匹配的条目</div>`
                      : fr.items
                          .slice(0, 80)
                          .map(
                            (it) => `
                              <div class="nnpr-row-wrap" style="padding:9px 12px;">
                                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                                  <div style="min-width:0; flex:1;">
                                    <div style="font-weight:600;">${escapeHtml(it.name)}</div>
                                    <div class="nnpr-muted">🧵 ${escapeHtml(it.preset)}</div>
                                  </div>
                                  <div style="display:flex; gap:5px; align-items:center;">
                                    <div class="nnpr-switch ${it.enabled ? 'on' : ''}" data-action="cross-find-toggle" data-preset="${escapeHtml(
                                      it.preset
                                    )}" data-id="${escapeHtml(it.id)}" title="直接开关此条目"></div>
                                    <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="cross-find-jump" data-preset="${escapeHtml(
                                      it.preset
                                    )}" data-id="${escapeHtml(it.id)}">去编辑</button>
                                  </div>
                                </div>
                                ${
                                  it.snippet
                                    ? `<div class="nnpr-muted" style="margin-top:4px; word-break:break-word;">${escapeHtml(it.snippet)}</div>`
                                    : ''
                                }
                              </div>
                            `
                          )
                          .join('')
                  }
                </div>
              </div>`
            : ''
        }
      `;
    };

    const renderCrossRegexSub = () => {
      if (!RX.isSupported()) {
        return `<div class="nnpr-card"><div class="nnpr-empty">当前酒馆助手版本未检测到预设正则接口（getTavernRegexes），请升级酒馆助手后重试。</div></div>`;
      }
      const selectable = pool.length > 0 ? pool : state.allNames;
      const q = state.crossCompareSearch.trim().toLowerCase();
      const targetCandidates = selectable
        .filter((n) => n !== state.crossRefPreset && (!q || n.toLowerCase().includes(q)))
        .slice(0, 50);
      const res = state.crossRegexResult;

      return `
        <div class="nnpr-card">
          <div class="nnpr-muted">选 1 个「参考预设」和要对比的目标预设，一键比对并缝合预设正则（自动同步当前使用中的预设）。</div>
          <select class="nnpr-select" id="nnpr-cross-ref-select">
            ${selectable
              .map(
                (n) =>
                  `<option value="${escapeHtml(n)}" ${n === state.crossRefPreset ? 'selected' : ''}>📌 参考预设：${escapeHtml(
                    n
                  )}</option>`
              )
              .join('')}
          </select>
          <div class="nnpr-toolbar" style="justify-content:space-between;">
            <span class="nnpr-muted">已勾 <b>${state.crossCompareTargets.size}</b> 个对比预设</span>
            <div style="display:flex; gap:6px;">
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-cmp-all">全选范围</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-cmp-none">清空</button>
            </div>
          </div>
          <input type="text" class="nnpr-input" id="nnpr-cross-cmp-search" placeholder="筛选对比预设..." value="${escapeHtml(
            state.crossCompareSearch
          )}" />
          <div class="nnpr-copy-targets" data-scroll-key="cross-cmp-targets" style="max-height:150px;">
            ${
              targetCandidates.length === 0
                ? `<div class="nnpr-empty" style="padding:10px;">没有可选的对比预设</div>`
                : targetCandidates
                    .map((n) => {
                      const isSel = state.crossCompareTargets.has(n);
                      return `
                        <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="cross-toggle-cmp-preset" data-preset="${escapeHtml(
                        n
                      )}">
                          <span>${isSel ? '☑' : '☐'}</span>
                          <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(n)}</span>
                        </div>
                      `;
                    })
                    .join('')
            }
          </div>
          <button type="button" class="nnpr-btn nnpr-btn-primary" style="width:100%;" data-action="cross-regex-run" ${
            state.crossRegexLoading ? 'disabled' : ''
          }>${state.crossRegexLoading ? escapeHtml(state.crossRegexProgress || '正则对比中...') : '🧩 开始对比并缝合正则'}</button>
        </div>
        ${
          res
            ? `
              <div class="nnpr-section">
                <div class="nnpr-section-head" style="cursor:default;">
                  <span>🟡 同名但内容/设置不同的正则（${res.diffs.length}）</span>
                </div>
                <div class="nnpr-section-list">
                  ${
                    res.diffs.length === 0
                      ? `<div class="nnpr-empty" style="padding:12px;">没有发现内容不同的正则！</div>`
                      : res.diffs
                          .map((d) => {
                            const exp = state.crossRegexExpandedDiffKeys.has(d.key);
                            return `
                              <div class="nnpr-row-wrap" style="padding:10px 12px;">
                                <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;">
                                  <div style="min-width:0; flex:1;">
                                    <div style="font-weight:600;">${escapeHtml(getRegexName(d.refRx))}</div>
                                    <div class="nnpr-muted">对比预设：${escapeHtml(d.targetPreset)} · ${escapeHtml(d.reason)}</div>
                                  </div>
                                  <button type="button" class="nnpr-btn nnpr-btn-sm ${exp ? 'nnpr-btn-primary' : ''}" data-action="cross-regex-toggle-diff" data-key="${escapeHtml(
                                    d.key
                                  )}">${exp ? '收起差异' : '🖍️ 看差异'}</button>
                                </div>
                                <div class="nnpr-toolbar" style="margin-top:8px;">
                                  <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="cross-regex-sync" data-dir="ref-to-target" data-key="${escapeHtml(
                                    d.key
                                  )}">参考 → 覆盖对比预设</button>
                                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-regex-sync" data-dir="target-to-ref" data-key="${escapeHtml(
                                    d.key
                                  )}">对比预设 → 覆回参考</button>
                                </div>
                                ${
                                  exp
                                    ? `<div style="margin-top:8px; display:flex; flex-direction:column; gap:6px;">
                                        <div class="nnpr-muted">查找正则（参考 vs 目标）：</div>
                                        ${renderLineDiffHtml(getRegexFind(d.refRx), getRegexFind(d.targetRx))}
                                        <div class="nnpr-muted">替换内容（参考 vs 目标）：</div>
                                        ${renderLineDiffHtml(getRegexReplace(d.refRx), getRegexReplace(d.targetRx))}
                                      </div>`
                                    : ''
                                }
                              </div>
                            `;
                          })
                          .join('')
                  }
                </div>
              </div>

              <div class="nnpr-section">
                <div class="nnpr-section-head" style="cursor:default;">
                  <span>🔴 对比预设缺少的正则（${res.missingInTargets.length}）</span>
                  ${
                    res.missingInTargets.length > 0
                      ? `<button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="cross-regex-copy-all">一键全补过去</button>`
                      : ''
                  }
                </div>
                <div class="nnpr-section-list">
                  ${
                    res.missingInTargets.length === 0
                      ? `<div class="nnpr-empty" style="padding:12px;">对比预设没有缺少参考预设的正则</div>`
                      : res.missingInTargets
                          .map(
                            (m, idx) => `
                              <div class="nnpr-row-wrap">
                                <div class="nnpr-row">
                                  <div class="nnpr-row-main" style="flex-direction:column; align-items:flex-start; gap:2px;">
                                    <span class="nnpr-item-name" style="cursor:default;">${escapeHtml(getRegexName(m.rx))}</span>
                                    <span class="nnpr-muted">缺少于：${escapeHtml(m.targetPreset)} · ${isRegexEnabled(m.rx) ? '已开启' : '已关闭'}</span>
                                  </div>
                                  <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="cross-regex-copy-one" data-type="missing" data-idx="${idx}">缝合过去</button>
                                </div>
                              </div>
                            `
                          )
                          .join('')
                  }
                </div>
              </div>

              <div class="nnpr-section">
                <div class="nnpr-section-head" style="cursor:default;">
                  <span>🟣 对比预设多出来的正则（${res.extraInTargets.length}）</span>
                </div>
                <div class="nnpr-section-list">
                  ${
                    res.extraInTargets.length === 0
                      ? `<div class="nnpr-empty" style="padding:12px;">对比预设没有多出来的正则</div>`
                      : res.extraInTargets
                          .map(
                            (m, idx) => `
                              <div class="nnpr-row-wrap">
                                <div class="nnpr-row">
                                  <div class="nnpr-row-main" style="flex-direction:column; align-items:flex-start; gap:2px;">
                                    <span class="nnpr-item-name" style="cursor:default;">${escapeHtml(getRegexName(m.rx))}</span>
                                    <span class="nnpr-muted">来自：${escapeHtml(m.targetPreset)} · ${isRegexEnabled(m.rx) ? '已开启' : '已关闭'}</span>
                                  </div>
                                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="cross-regex-copy-one" data-type="extra" data-idx="${idx}">补回参考</button>
                                </div>
                              </div>
                            `
                          )
                          .join('')
                  }
                </div>
              </div>

              <div class="nnpr-section">
                <div class="nnpr-section-head" data-action="cross-regex-toggle-same">
                  <span>${state.crossRegexSameCollapsed ? '▸' : '▾'} 🟢 完全相同的正则（${res.sameItems.length}）</span>
                  <span class="nnpr-muted" style="font-weight:400;">${state.crossRegexSameCollapsed ? '展开' : '收起'}</span>
                </div>
                ${
                  state.crossRegexSameCollapsed
                    ? ''
                    : `<div class="nnpr-section-list">
                        ${
                          res.sameItems.length === 0
                            ? `<div class="nnpr-empty" style="padding:12px;">暂无完全相同的正则</div>`
                            : res.sameItems
                                .map(
                                  (s) => `
                                    <div class="nnpr-row-wrap">
                                      <div class="nnpr-row">
                                        <div class="nnpr-row-main" style="flex-direction:column; align-items:flex-start; gap:2px;">
                                          <span class="nnpr-item-name" style="cursor:default;">${escapeHtml(getRegexName(s.refRx))}</span>
                                          <span class="nnpr-muted">已一致：${escapeHtml(s.targetPreset)}</span>
                                        </div>
                                      </div>
                                    </div>
                                  `
                                )
                                .join('')
                        }
                      </div>`
                }
              </div>
            `
            : ''
        }
      `;
    };

    const renderCrossWbSub = () => {
      if (!WB.isSupported()) {
        return `<div class="nnpr-card"><div class="nnpr-empty">当前酒馆助手版本未检测到世界书读写接口（getWorldbookNames / getWorldbook），请升级酒馆助手后再试。</div></div>`;
      }
      const sortBooks = (names, query) => {
        const q = String(query || '').trim().toLowerCase();
        const filtered = (names || []).filter((n) => !q || n.toLowerCase().includes(q));
        filtered.sort((a, b) => {
          const aAct = state.wbActiveSet.has(a) ? 0 : 1;
          const bAct = state.wbActiveSet.has(b) ? 0 : 1;
          if (aAct !== bAct) return aAct - bAct;
          return a.localeCompare(b, 'zh-CN');
        });
        return { total: filtered.length, shown: filtered.slice(0, 50) };
      };

      const modeBar = `
        <div class="nnpr-ai-modebar">
          <button type="button" class="nnpr-pill ${state.wbSubMode !== 'preset_to_wb' ? 'active' : ''}" data-action="wb-submode" data-val="wb_to_preset">📖 世界书 → 预设</button>
          <button type="button" class="nnpr-pill ${state.wbSubMode === 'preset_to_wb' ? 'active' : ''}" data-action="wb-submode" data-val="preset_to_wb">🧵 预设 → 世界书</button>
        </div>
      `;

      if (state.wbSubMode !== 'preset_to_wb') {
        const bookList = sortBooks(state.wbAllNames, state.wbSrcBookSearch);
        const eq = state.wbSrcEntrySearch.trim().toLowerCase();
        const filteredEntries = state.wbSrcEntries
          .map((e, idx) => ({ entry: e, idx, id: getWbEntryId(e, idx) }))
          .filter(
            ({ entry, idx }) =>
              !eq ||
              getWbEntryName(entry, idx).toLowerCase().includes(eq) ||
              getWbEntryContent(entry).toLowerCase().includes(eq)
          );
        const pq = state.wbDstPresetSearch.trim().toLowerCase();
        const presetCandidates = state.allNames.filter((n) => !pq || n.toLowerCase().includes(pq)).slice(0, 50);
        const selEntryCnt = state.wbSrcSelectedIds.size;
        const selPresetCnt = state.wbDstPresets.size;

        return (
          modeBar +
          `
          <div class="nnpr-card">
            <div class="nnpr-toolbar" style="justify-content:space-between;">
              <strong>① 选择来源世界书（共 ${state.wbAllNames.length} 本）</strong>
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="wb-refresh-names">🔄 刷新书单</button>
            </div>
            <input type="text" class="nnpr-input" id="nnpr-wb-src-book-search" placeholder="搜世界书名（优先置顶启用中，最多显 50 本）..." value="${escapeHtml(
              state.wbSrcBookSearch
            )}" />
            <div class="nnpr-copy-targets" style="max-height:145px;">
              ${
                bookList.shown.length === 0
                  ? `<div class="nnpr-empty" style="padding:10px;">没有匹配的世界书</div>`
                  : bookList.shown
                      .map((bName) => {
                        const isSel = state.wbSrcBookName === bName;
                        const isAct = state.wbActiveSet.has(bName);
                        return `
                          <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="wb-pick-src-book" data-book="${escapeHtml(
                            bName
                          )}">
                            <span>${isSel ? '●' : '○'}</span>
                            <span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(
                              bName
                            )}</span>
                            ${isAct ? `<span class="nnpr-badge nnpr-badge-green">启用中</span>` : ''}
                          </div>`;
                      })
                      .join('')
              }
            </div>
            ${
              bookList.total > bookList.shown.length
                ? `<div class="nnpr-muted" style="font-size:11.5px;">已显示前 50 / 共 ${bookList.total} 本，输入关键词可精准定位</div>`
                : ''
            }
          </div>

          ${
            state.wbSrcBookName
              ? `<div class="nnpr-card">
                  <div class="nnpr-toolbar" style="justify-content:space-between;">
                    <strong>② 勾选要缝合的条目（已选 ${selEntryCnt}/${state.wbSrcEntries.length}）</strong>
                    <div style="display:flex; gap:5px;">
                      <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="wb-src-sel-on">全选已开</button>
                      <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="wb-src-sel-all">全选当前</button>
                      <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="wb-src-sel-none">清空</button>
                    </div>
                  </div>
                  ${
                    state.wbSrcLoading
                      ? `<div class="nnpr-empty" style="padding:12px;">正在读取「${escapeHtml(state.wbSrcBookName)}」...</div>`
                      : `
                        <input type="text" class="nnpr-input" id="nnpr-wb-src-entry-search" placeholder="筛选条目标题或正文..." value="${escapeHtml(
                          state.wbSrcEntrySearch
                        )}" />
                        <div class="nnpr-copy-targets" style="max-height:190px;">
                          ${
                            filteredEntries.length === 0
                              ? `<div class="nnpr-empty" style="padding:10px;">这本书没有匹配的条目</div>`
                              : filteredEntries
                                  .map(({ entry, idx, id }) => {
                                    const isSel = state.wbSrcSelectedIds.has(id);
                                    const on = isWbEntryEnabled(entry);
                                    const isConst = isWbEntryConstant(entry);
                                    const posTxt = getWbPosBadgeText(entry);
                                    const tok = estimateTokens(getWbEntryContent(entry));
                                    return `
                                      <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="wb-toggle-src-entry" data-id="${escapeHtml(
                                        id
                                      )}">
                                        <span>${isSel ? '☑' : '☐'}</span>
                                        <span>${on ? '🟢' : '⚪'}</span>
                                        <span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${
                                          isConst ? '🔵' : '🟩'
                                        } ${escapeHtml(getWbEntryName(entry, idx))}</span>
                                        <span class="nnpr-badge nnpr-badge-muted">${escapeHtml(posTxt)}</span>
                                        <span class="nnpr-badge nnpr-badge-muted">~${tok}t</span>
                                      </div>`;
                                  })
                                  .join('')
                          }
                        </div>`
                  }
                </div>

                <div class="nnpr-card">
                  <strong>③ 选择目标预设与写入规则（已选 ${selPresetCnt} 个预设）</strong>
                  <input type="text" class="nnpr-input" id="nnpr-wb-dst-preset-search" placeholder="搜索目标预设..." value="${escapeHtml(
                    state.wbDstPresetSearch
                  )}" />
                  <div class="nnpr-copy-targets" style="max-height:130px;">
                    ${presetCandidates
                      .map((pName) => {
                        const isSel = state.wbDstPresets.has(pName);
                        return `
                          <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="wb-toggle-dst-preset" data-preset="${escapeHtml(
                            pName
                          )}">
                            <span>${isSel ? '☑' : '☐'}</span>
                            <span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(
                              pName
                            )}</span>
                            ${pName === state.loadedPresetName ? `<span class="nnpr-badge nnpr-badge-green">当前</span>` : ''}
                          </div>`;
                      })
                      .join('')}
                  </div>
                  <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <select class="nnpr-select" id="nnpr-wb-w2p-enable" style="flex:1; min-width:140px;">
                      <option value="keep" ${state.wbW2pEnableMode === 'keep' ? 'selected' : ''}>开关：保留世界书原开关</option>
                      <option value="all_on" ${state.wbW2pEnableMode === 'all_on' ? 'selected' : ''}>开关：全部默认开启</option>
                      <option value="all_off" ${state.wbW2pEnableMode === 'all_off' ? 'selected' : ''}>开关：全部默认关闭</option>
                    </select>
                    <select class="nnpr-select" id="nnpr-wb-w2p-pos" style="flex:1; min-width:160px;">
                      <option value="relative" ${state.wbW2pPosMode === 'relative' ? 'selected' : ''}>非@D条目：相对位置（@D保留原深度）</option>
                      <option value="at_depth_4" ${state.wbW2pPosMode === 'at_depth_4' ? 'selected' : ''}>非@D条目：统一转 @D4</option>
                      <option value="at_depth_1" ${state.wbW2pPosMode === 'at_depth_1' ? 'selected' : ''}>非@D条目：统一转 @D1</option>
                    </select>
                    <select class="nnpr-select" id="nnpr-wb-w2p-dup" style="flex:1; min-width:150px;">
                      <option value="skip" ${state.wbW2pDupMode === 'skip' ? 'selected' : ''}>🛡️ 同名自动跳过</option>
                      <option value="keep_copy" ${state.wbW2pDupMode === 'keep_copy' ? 'selected' : ''}>📑 同名保留副本</option>
                      <option value="overwrite" ${state.wbW2pDupMode === 'overwrite' ? 'selected' : ''}>✏️ 覆盖同名正文</option>
                    </select>
                  </div>
                  ${
                    selPresetCnt > 0
                      ? renderBaiBaiGroupPicker(
                          'wb-to-preset',
                          state.wbW2pBaiBaiChoice,
                          state.wbW2pBaiBaiNewName,
                          Array.from(state.wbDstPresets),
                          true,
                          { value: '__auto_wb__', label: `✨ 自动按世界书名建柏宝箱文件夹（📖 ${state.wbSrcBookName}）` }
                        )
                      : ''
                  }
                  <button type="button" class="nnpr-btn nnpr-btn-primary" style="width:100%;" data-action="wb-run-w2p" ${
                    state.wbW2pBusy || selEntryCnt === 0 || selPresetCnt === 0 ? 'disabled' : ''
                  }>${
                    state.wbW2pBusy ? '正在缝合写入...' : `🧵 一键缝合 ${selEntryCnt} 条到选中的 ${selPresetCnt} 个预设`
                  }</button>
                </div>`
              : `<div class="nnpr-card"><div class="nnpr-muted">👆 先点选上面任意一本世界书，即可勾选条目一键缝入预设（绝不动采样参数）。</div></div>`
          }
        `
        );
      }

      // 方向 2：预设 → 世界书
      const p2wQ = state.wbP2wEntrySearch.trim().toLowerCase();
      const filteredP2w = state.wbP2wPrompts.filter(
        (p) => !p2wQ || (p.name || '').toLowerCase().includes(p2wQ) || (p.content || '').toLowerCase().includes(p2wQ)
      );
      const selP2wCnt = state.wbP2wSelectedIds.size;
      const dstBooks = sortBooks(state.wbAllNames, state.wbP2wDstBookSearch);

      return (
        modeBar +
        `
        <div class="nnpr-card">
          <strong>① 选择来源预设（自动跳过系统占位符）</strong>
          <select class="nnpr-select" id="nnpr-wb-p2w-preset-sel">
            ${state.allNames
              .map(
                (n) =>
                  `<option value="${escapeHtml(n)}" ${n === state.wbP2wPresetName ? 'selected' : ''}>🧵 ${escapeHtml(
                    n
                  )}${n === state.loadedPresetName ? '（当前）' : ''}</option>`
              )
              .join('')}
          </select>
          <div class="nnpr-toolbar" style="justify-content:space-between;">
            <span class="nnpr-muted">已选 <b>${selP2wCnt}</b> / ${state.wbP2wPrompts.length} 条可转换条目</span>
            <div style="display:flex; gap:5px;">
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="wb-p2w-refresh" title="重新读取来源预设条目">🔄 刷新</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="wb-p2w-sel-on">全选已开</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="wb-p2w-sel-all">全选当前</button>
              <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="wb-p2w-sel-none">清空</button>
            </div>
          </div>
          ${
            state.wbP2wLoading
              ? `<div class="nnpr-empty" style="padding:12px;">正在读取预设条目...</div>`
              : `
                <input type="text" class="nnpr-input" id="nnpr-wb-p2w-entry-search" placeholder="筛选预设条目标题或正文..." value="${escapeHtml(
                  state.wbP2wEntrySearch
                )}" />
                <div class="nnpr-copy-targets" style="max-height:190px;">
                  ${
                    filteredP2w.length === 0
                      ? `<div class="nnpr-empty" style="padding:10px;">没有匹配的条目</div>`
                      : filteredP2w
                          .map((p) => {
                            const pid = getPromptId(p);
                            const isSel = state.wbP2wSelectedIds.has(pid);
                            const roleInfo = getRoleBadgeInfo(p);
                            const posTxt = getPosBadgeText(p);
                            const tok = estimateTokens(p.content || '');
                            return `
                              <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="wb-toggle-p2w-entry" data-id="${escapeHtml(
                                pid
                              )}">
                                <span>${isSel ? '☑' : '☐'}</span>
                                <span>${p.enabled ? '🟢' : '⚪'}</span>
                                <span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(
                                  p.name || pid
                                )}</span>
                                <span class="nnpr-badge ${roleInfo.cls}">${roleInfo.icon}</span>
                                <span class="nnpr-badge nnpr-badge-muted">${escapeHtml(posTxt)}</span>
                                <span class="nnpr-badge nnpr-badge-muted">~${tok}t</span>
                              </div>`;
                          })
                          .join('')
                  }
                </div>`
          }
        </div>

        <div class="nnpr-card">
          <strong>② 选择目标世界书与转换规则</strong>
          <div class="nnpr-pills">
            <button type="button" class="nnpr-pill ${state.wbP2wTargetMode === 'new' ? 'active' : ''}" data-action="wb-p2w-target-mode" data-val="new">✨ 新建一本世界书</button>
            <button type="button" class="nnpr-pill ${state.wbP2wTargetMode === 'existing' ? 'active' : ''}" data-action="wb-p2w-target-mode" data-val="existing">📚 追加到已有世界书</button>
          </div>
          ${
            state.wbP2wTargetMode === 'new'
              ? `<input type="text" class="nnpr-input" id="nnpr-wb-p2w-new-name" placeholder="输入新世界书名称..." value="${escapeHtml(
                  state.wbP2wNewBookName
                )}" />`
              : `
                <input type="text" class="nnpr-input" id="nnpr-wb-p2w-dst-search" placeholder="搜索要追加的已有世界书（限显 50 本）..." value="${escapeHtml(
                  state.wbP2wDstBookSearch
                )}" />
                <div class="nnpr-copy-targets" style="max-height:135px;">
                  ${
                    dstBooks.shown.length === 0
                      ? `<div class="nnpr-empty" style="padding:10px;">没有匹配的世界书</div>`
                      : dstBooks.shown
                          .map((bName) => {
                            const isSel = state.wbP2wDstBookName === bName;
                            const isAct = state.wbActiveSet.has(bName);
                            return `
                              <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="wb-pick-p2w-dst-book" data-book="${escapeHtml(
                                bName
                              )}">
                                <span>${isSel ? '●' : '○'}</span>
                                <span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(
                                  bName
                                )}</span>
                                ${isAct ? `<span class="nnpr-badge nnpr-badge-green">启用中</span>` : ''}
                              </div>`;
                          })
                          .join('')
                  }
                </div>`
          }
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            <select class="nnpr-select" id="nnpr-wb-p2w-trigger" style="flex:1; min-width:150px;">
              <option value="constant" ${state.wbP2wTriggerMode === 'constant' ? 'selected' : ''}>🔵 蓝灯常驻（推荐，还原预设）</option>
              <option value="selective" ${state.wbP2wTriggerMode === 'selective' ? 'selected' : ''}>🟢 绿灯关键词（以标题为词）</option>
            </select>
            <select class="nnpr-select" id="nnpr-wb-p2w-relpos" style="flex:1; min-width:160px;">
              <option value="before_character_definition" ${state.wbP2wRelPos === 'before_character_definition' ? 'selected' : ''}>相对条目 → 角色定义前（@D保留原深度）</option>
              <option value="after_character_definition" ${state.wbP2wRelPos === 'after_character_definition' ? 'selected' : ''}>相对条目 → 角色定义后</option>
              <option value="before_author_note" ${state.wbP2wRelPos === 'before_author_note' ? 'selected' : ''}>相对条目 → 作者注释前</option>
              <option value="after_author_note" ${state.wbP2wRelPos === 'after_author_note' ? 'selected' : ''}>相对条目 → 作者注释后</option>
              <option value="at_depth_4" ${state.wbP2wRelPos === 'at_depth_4' ? 'selected' : ''}>相对条目 → 统一 @D4</option>
            </select>
            <select class="nnpr-select" id="nnpr-wb-p2w-enable" style="flex:1; min-width:130px;">
              <option value="keep" ${state.wbP2wEnableMode === 'keep' ? 'selected' : ''}>开关：保留预设原开关</option>
              <option value="all_on" ${state.wbP2wEnableMode === 'all_on' ? 'selected' : ''}>开关：全部开启</option>
            </select>
            ${
              state.wbP2wTargetMode === 'existing'
                ? `<select class="nnpr-select" id="nnpr-wb-p2w-dup" style="flex:1; min-width:140px;">
                    <option value="skip" ${state.wbP2wDupMode === 'skip' ? 'selected' : ''}>🛡️ 同名自动跳过</option>
                    <option value="keep_copy" ${state.wbP2wDupMode === 'keep_copy' ? 'selected' : ''}>📑 同名保留副本</option>
                    <option value="overwrite" ${state.wbP2wDupMode === 'overwrite' ? 'selected' : ''}>✏️ 覆盖同名条目</option>
                  </select>`
                : ''
            }
          </div>
          <button type="button" class="nnpr-btn nnpr-btn-primary" style="width:100%;" data-action="wb-run-p2w" ${
            state.wbP2wBusy || selP2wCnt === 0 || (state.wbP2wTargetMode === 'existing' && !state.wbP2wDstBookName)
              ? 'disabled'
              : ''
          }>${
            state.wbP2wBusy
              ? '正在写入世界书...'
              : state.wbP2wTargetMode === 'new'
              ? `📖 新建世界书并转入 ${selP2wCnt} 条`
              : `📖 追加 ${selP2wCnt} 条到「${escapeHtml(state.wbP2wDstBookName || '请选择')}」`
          }</button>
        </div>
      `
      );
    };

    return `
      <div class="nnpr-pills">
        <button type="button" class="nnpr-pill ${tab === 'compare' ? 'active' : ''}" data-action="cross-tab" data-val="compare">🔄 参考预设对比</button>
        <button type="button" class="nnpr-pill ${tab === 'migrate' ? 'active' : ''}" data-action="cross-tab" data-val="migrate">🚀 旧版→新版迁移</button>
        <button type="button" class="nnpr-pill ${tab === 'wb' ? 'active' : ''}" data-action="cross-tab" data-val="wb">📖 书↔预设</button>
        <button type="button" class="nnpr-pill ${tab === 'regex' ? 'active' : ''}" data-action="cross-tab" data-val="regex">🧩 缝合正则</button>
        <button type="button" class="nnpr-pill ${tab === 'find' ? 'active' : ''}" data-action="cross-tab" data-val="find">🔎 跨预设找条目</button>
        <button type="button" class="nnpr-pill ${tab === 'batch' ? 'active' : ''}" data-action="cross-tab" data-val="batch">✏️ 跨预设批量替换</button>
        <button type="button" class="nnpr-pill ${tab === 'scope' ? 'active' : ''}" data-action="cross-tab" data-val="scope">📋 扫描名单 (${pool.length})</button>
      </div>
      ${
        tab === 'compare'
          ? renderCompareSub()
          : tab === 'migrate'
          ? renderCrossMigrateSub()
          : tab === 'wb'
          ? renderCrossWbSub()
          : tab === 'regex'
          ? renderCrossRegexSub()
          : tab === 'find'
          ? renderCrossFindSub()
          : tab === 'batch'
          ? renderCrossBatchSub()
          : renderScopeSub()
      }
    `;
  }

  function renderAiStudioTab() {
    const pickedPrompts = state.prompts.filter((p) => state.aiSelectedIds.has(getPromptId(p)));
    const pickedTokens = pickedPrompts.reduce((sum, p) => sum + estimateTokens(p.content || ''), 0);
    const srcQ = state.aiSourceSearch.trim().toLowerCase();
    const filteredSrc = state.prompts.filter(
      (p) => !srcQ || (p.name || '').toLowerCase().includes(srcQ) || (p.content || '').toLowerCase().includes(srcQ)
    );
    const writeTarget = state.aiWriteTargetPreset || state.currentPreset;
    const selCardCount = state.aiCards.filter((c) => c.selected).length;
    const editingApi = aiApiStore.customApis.find((a) => a.id === state.aiEditingApiId) || {
      id: '',
      name: '',
      baseUrl: '',
      apiKey: '',
      model: '',
      temperature: '0.7',
      maxTokens: '4096',
    };

    const apiOptions = [
      `<option value="main" ${aiApiStore.apiMode === 'main' ? 'selected' : ''}>酒馆主 API（静默，不污染聊天）</option>`,
      ...aiApiStore.customApis.map(
        (a) =>
          `<option value="custom:${escapeHtml(a.id)}" ${
            aiApiStore.apiMode === 'custom' && aiApiStore.activeCustomApiId === a.id ? 'selected' : ''
          }>副 API · ${escapeHtml(a.name || a.model)}</option>`
      ),
    ].join('');

    const modeBarHtml = `
      <div class="nnpr-ai-modebar">
        <button type="button" class="nnpr-pill ${state.aiSubMode !== 'form' ? 'active' : ''}" data-action="ai-submode" data-val="chat">🧶 线团对话</button>
        <button type="button" class="nnpr-pill ${state.aiSubMode === 'form' ? 'active' : ''}" data-action="ai-submode" data-val="form">📝 表单工坊</button>
      </div>
    `;
    if (state.aiSubMode !== 'form') {
      return modeBarHtml + renderXiantuanChatView(apiOptions, editingApi);
    }

    return modeBarHtml + `
      <div class="nnpr-card">
        <div class="nnpr-toolbar" style="justify-content:space-between;">
          <strong>✨ AI 预设条目自动拆分 / 完善工坊</strong>
          <div style="display:flex; gap:5px; flex-wrap:wrap;">
            <button type="button" class="nnpr-btn nnpr-btn-sm ${state.aiHistoryPanelOpen ? 'nnpr-btn-primary' : ''}" data-action="ai-toggle-history">🕒 历史记录 (${aiHistoryStore.length})${state.aiHistoryPanelOpen ? ' ▲' : ' ▼'}</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm ${state.aiApiPanelOpen ? 'nnpr-btn-primary' : ''}" data-action="ai-toggle-api-panel">🔌 主/副 API${state.aiApiPanelOpen ? ' ▲' : ' ▼'}</button>
          </div>
        </div>
        <div class="nnpr-muted">勾选条目后可一键导出 TXT 或交给 AI 自动拆分、改写、补充新条目；生成结果会拆成独立卡片，可直接选柏宝箱分组写回预设，绝不动采样参数。</div>

        ${
          state.aiApiPanelOpen
            ? `<div style="padding:10px; border-radius:12px; background:var(--nn-bg-soft); border:1px solid var(--nn-border); display:flex; flex-direction:column; gap:8px;">
                <div class="nnpr-toolbar" style="justify-content:space-between;">
                  <strong>🔌 自定义副 API（仅存你本地浏览器，默认不随备份导出）</strong>
                  <div style="display:flex; gap:5px; flex-wrap:wrap;">
                    <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="ai-preset-deepseek" data-model="deepseek-chat">🐳 一键填 DeepSeek (Chat)</button>
                    <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="ai-preset-deepseek" data-model="deepseek-reasoner">🐳 DeepSeek-R1</button>
                    <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="ai-api-new">+ 清空新建</button>
                  </div>
                </div>
                <label style="display:inline-flex; align-items:center; gap:6px; font-size:12px; cursor:pointer;">
                  <input type="checkbox" id="nnpr-ai-stream-chk" ${aiApiStore.streamEnabled ? 'checked' : ''} /> 启用流式输出（边生成边显示）
                </label>
                ${
                  aiApiStore.customApis.length > 0
                    ? `<div style="display:flex; flex-direction:column; gap:5px;">
                        ${aiApiStore.customApis
                          .map(
                            (a) => `
                            <div class="nnpr-row" style="padding:6px 8px; border:1px solid var(--nn-border); border-radius:9px;">
                              <div style="min-width:0; flex:1;">
                                <div style="font-weight:600; font-size:12.5px;">${escapeHtml(a.name)} <span class="nnpr-badge nnpr-badge-blue">${escapeHtml(a.model)}</span></div>
                                <div class="nnpr-muted" style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(a.baseUrl)} · ${a.apiKey ? '已填 Key' : '未填 Key'}</div>
                              </div>
                              <div style="display:flex; gap:5px;">
                                <button type="button" class="nnpr-btn nnpr-btn-sm ${aiApiStore.apiMode === 'custom' && aiApiStore.activeCustomApiId === a.id ? 'nnpr-btn-primary' : ''}" data-action="ai-api-use" data-id="${escapeHtml(a.id)}">使用</button>
                                <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="ai-api-edit" data-id="${escapeHtml(a.id)}">编辑</button>
                                <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-action="ai-api-del" data-id="${escapeHtml(a.id)}">删</button>
                              </div>
                            </div>`
                          )
                          .join('')}
                      </div>`
                    : ''
                }
                <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:6px;">
                  <input type="text" class="nnpr-input" id="nnpr-ai-api-name" placeholder="配置名（如 DeepSeek 官方）" value="${escapeHtml(state.aiDraftApi ? state.aiDraftApi.name : editingApi.name)}" />
                  <input type="text" class="nnpr-input" id="nnpr-ai-api-url" placeholder="Base URL（如 https://api.deepseek.com/v1）" value="${escapeHtml(state.aiDraftApi ? state.aiDraftApi.baseUrl : editingApi.baseUrl)}" />
                  <input type="password" class="nnpr-input" id="nnpr-ai-api-key" placeholder="${
                    editingApi.id && editingApi.apiKey ? '已保存 Key（留空保持不变，填新值则覆盖）' : 'API Key（sk-...，仅存本地）'
                  }" value="${escapeHtml(state.aiDraftApi?.apiKey || '')}" autocomplete="off" />
                  <div style="display:flex; gap:5px;">
                    <input type="text" class="nnpr-input" id="nnpr-ai-api-model" placeholder="模型名（如 deepseek-chat）" value="${escapeHtml(state.aiDraftApi ? state.aiDraftApi.model : editingApi.model)}" style="flex:1;" />
                    <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="ai-fetch-models">拉取</button>
                  </div>
                </div>
                ${
                  state.aiFetchedModels.length > 0
                    ? `<div style="display:flex; flex-direction:column; gap:5px;">
                        <div class="nnpr-muted" style="font-size:11.5px;">点选已拉取的模型（共 ${state.aiFetchedModels.length} 个）：</div>
                        <div class="nnpr-pills" style="max-height:130px; overflow-y:auto;">
                          ${state.aiFetchedModels
                            .map(
                              (m) =>
                                `<button type="button" class="nnpr-pill" data-action="pick-ai-fetched-model" data-val="${escapeHtml(m)}">${escapeHtml(m)}</button>`
                            )
                            .join('')}
                        </div>
                      </div>`
                    : ''
                }
                <div class="nnpr-toolbar">
                  <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="ai-api-save">💾 保存并启用此副 API</button>
                </div>
              </div>`
            : ''
        }

        ${
          state.aiHistoryPanelOpen
            ? `<div style="padding:10px; border-radius:12px; background:var(--nn-bg-soft); border:1px solid var(--nn-border); display:flex; flex-direction:column; gap:8px;">
                <div class="nnpr-toolbar" style="justify-content:space-between;">
                  <strong>🕒 本地历史修改记录（最多保留 ${MAX_AI_HISTORY_RECORDS} 条，绝不含 API Key）</strong>
                  ${
                    aiHistoryStore.length > 0
                      ? `<button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-action="ai-history-clear">🧹 清空历史</button>`
                      : ''
                  }
                </div>
                ${
                  aiHistoryStore.length === 0
                    ? `<div class="nnpr-muted">还没有写入记录。每次把 AI 改写结果写入预设时，会自动在这里留档（覆盖旧版前也会自动备份原正文）。</div>`
                    : `<div style="display:flex; flex-direction:column; gap:6px; max-height:260px; overflow-y:auto;">
                        ${aiHistoryStore
                          .map((rec) => {
                            const isExp = state.aiHistoryExpandedId === rec.id;
                            const hasRollback = (rec.items || []).some((it) => it.action === 'overwritten' && it.beforeContent !== null);
                            const wmLabel =
                              rec.writeMode === 'overwrite'
                                ? '覆盖原版'
                                : rec.writeMode === 'append_cot'
                                ? '追加末尾'
                                : rec.writeMode === 'skip'
                                ? '跳过同名'
                                : rec.writeMode === 'similar_new'
                                ? '写类似内容'
                                : '保留原版';
                            return `
                              <div style="padding:8px; border-radius:9px; border:1px solid var(--nn-border); background:var(--nn-card); display:flex; flex-direction:column; gap:5px;">
                                <div class="nnpr-toolbar" style="justify-content:space-between;">
                                  <div style="font-size:12px; font-weight:600; min-width:0; flex:1;">
                                    ${escapeHtml(formatHistoryTime(rec.time))} · ${escapeHtml(rec.targetPreset || '')}
                                    <span class="nnpr-badge nnpr-badge-blue">${wmLabel}</span>
                                    ${rec.refPreset ? `<span class="nnpr-badge nnpr-badge-muted">参考:${escapeHtml(rec.refPreset)}</span>` : ''}
                                    ${rec.folderName ? `<span class="nnpr-badge nnpr-badge-muted">📁 ${escapeHtml(rec.folderName)}</span>` : ''}
                                  </div>
                                  <div style="display:flex; gap:4px; flex-wrap:wrap;">
                                    <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="ai-history-toggle-detail" data-id="${escapeHtml(rec.id)}">${isExp ? '收起' : '查看'}</button>
                                    ${
                                      hasRollback
                                        ? `<button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="ai-history-rollback" data-id="${escapeHtml(rec.id)}">↩️ 恢复旧版</button>`
                                        : ''
                                    }
                                    <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="ai-history-reapply" data-id="${escapeHtml(rec.id)}">📥 再次写入</button>
                                    <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-action="ai-history-del" data-id="${escapeHtml(rec.id)}">删</button>
                                  </div>
                                </div>
                                ${
                                  rec.instruction
                                    ? `<div class="nnpr-muted" style="font-size:11.5px;">需求：${escapeHtml(rec.instruction)}</div>`
                                    : ''
                                }
                                ${
                                  isExp
                                    ? `<div style="display:flex; flex-direction:column; gap:6px; margin-top:4px; border-top:1px dashed var(--nn-border); padding-top:6px;">
                                        ${(rec.items || [])
                                          .map(
                                            (it) => `
                                            <div style="font-size:11.5px; display:flex; flex-direction:column; gap:3px;">
                                                <div class="nnpr-toolbar" style="justify-content:space-between;">
                                                  <div><strong>${escapeHtml(it.name || '未命名')}</strong> <span class="nnpr-badge nnpr-badge-muted">${it.action === 'overwritten' ? '覆盖' : '新增'}</span></div>
                                                  ${
                                                    it.beforeContent !== null
                                                      ? `<button type="button" class="nnpr-btn nnpr-btn-sm" data-action="ai-history-diff" data-rec-id="${escapeHtml(rec.id)}" data-item-name="${escapeHtml(it.name || '')}">🔍 红绿 Diff</button>`
                                                      : ''
                                                  }
                                                </div>
                                              ${
                                                it.beforeContent !== null
                                                  ? `<div class="nnpr-muted">修改前：${escapeHtml(String(it.beforeContent).slice(0, 160))}${String(it.beforeContent).length > 160 ? '...' : ''}</div>`
                                                  : ''
                                              }
                                              <div>修改后：${escapeHtml(String(it.afterContent || '').slice(0, 180))}${String(it.afterContent || '').length > 180 ? '...' : ''}</div>
                                            </div>`
                                          )
                                          .join('')}
                                      </div>`
                                    : ''
                                }
                              </div>`;
                          })
                          .join('')}
                      </div>`
                }
              </div>`
            : ''
        }

        <div class="nnpr-pills">
          ${[
            ['split', '✂️ 自动拆分条目'],
            ['refine', '🛠️ 精修 / 完善'],
            ['add', '➕ 参考风格新增'],
            ['audit', '🩺 查冲突 & 瘦身'],
          ]
            .map(
              ([mVal, mLab]) =>
                `<button type="button" class="nnpr-pill ${state.aiMode === mVal ? 'active' : ''}" data-action="ai-mode" data-val="${mVal}">${mLab}</button>`
            )
            .join('')}
        </div>

        <div style="display:flex; flex-direction:column; gap:6px; padding:8px; border-radius:10px; background:var(--nn-bg-soft); border:1px solid var(--nn-border);">
          <div class="nnpr-toolbar" style="justify-content:space-between;">
            <select class="nnpr-select" id="nnpr-ai-ref-preset" style="flex:1; min-width:160px;">
              <option value="">📚 输入参考预设（选填：可跨预设参考某个版本写法）</option>
              ${state.allNames
                .filter((n) => n !== state.currentPreset)
                .map(
                  (n) =>
                    `<option value="${escapeHtml(n)}" ${state.aiRefPreset === n ? 'selected' : ''}>参考预设：${escapeHtml(n)}</option>`
                )
                .join('')}
            </select>
            ${
              state.aiRefPreset
                ? `<button type="button" class="nnpr-btn nnpr-btn-sm" id="nnpr-ai-ref-toggle-btn" data-action="ai-toggle-ref-picker">
                    ${state.aiRefLoading ? '读取中...' : `勾选参考条目（已选 ${state.aiRefSelectedIds.size} 条）${state.aiRefPickerOpen ? '▲' : '▼'}`}
                  </button>`
                : ''
            }
          </div>
          ${
            state.aiRefPreset && state.aiRefPickerOpen
              ? `<div style="display:flex; flex-direction:column; gap:5px;">
                  <input type="text" class="nnpr-input" id="nnpr-ai-ref-search" placeholder="搜索参考预设里的条目..." value="${escapeHtml(state.aiRefSearch)}" />
                  <div class="nnpr-copy-targets" data-scroll-key="ai-ref-list" style="max-height:150px;">
                    ${state.aiRefPrompts
                      .filter(
                        (p) =>
                          !state.aiRefSearch.trim() ||
                          (p.name || '').toLowerCase().includes(state.aiRefSearch.trim().toLowerCase()) ||
                          (p.content || '').toLowerCase().includes(state.aiRefSearch.trim().toLowerCase())
                      )
                      .map((p) => {
                        const pid = getPromptId(p);
                        const isSel = state.aiRefSelectedIds.has(pid);
                        return `
                          <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="ai-toggle-ref-id" data-id="${escapeHtml(pid)}">
                            <span>${isSel ? '☑' : '☐'}</span>
                            <span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(p.name || pid)}</span>
                            <span class="nnpr-badge nnpr-badge-muted">~${estimateTokens(p.content || '')}t</span>
                          </div>`;
                      })
                      .join('')}
                  </div>
                </div>`
              : ''
          }
        </div>

        <div class="nnpr-toolbar" style="justify-content:space-between;">
          <button type="button" class="nnpr-btn nnpr-btn-sm" id="nnpr-ai-src-toggle-btn" data-action="ai-toggle-source">
            📌 勾选当前预设条目（已选 ${pickedPrompts.length} 条 · ~${pickedTokens}t）${state.aiSourcePickerOpen ? '▲' : '▼'}
          </button>
          <div id="nnpr-ai-src-actions" style="display:${pickedPrompts.length > 0 ? 'flex' : 'none'}; gap:5px;">
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="ai-copy-picked-txt">📋 复制已选 TXT</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="ai-export-picked-txt">📥 导出 .txt</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-action="ai-clear-picked">清空</button>
          </div>
        </div>

        ${
          state.aiSourcePickerOpen
            ? `<div style="display:flex; flex-direction:column; gap:6px; padding:8px; border-radius:10px; background:var(--nn-bg-soft); border:1px solid var(--nn-border);">
                <input type="text" class="nnpr-input" id="nnpr-ai-source-search" placeholder="搜索条目标题或正文..." value="${escapeHtml(state.aiSourceSearch)}" />
                <div class="nnpr-copy-targets" data-scroll-key="ai-source-list" style="max-height:170px;">
                  ${filteredSrc
                    .map((p) => {
                      const pid = getPromptId(p);
                      const isSel = state.aiSelectedIds.has(pid);
                      return `
                        <div class="nnpr-copy-target-item ${isSel ? 'selected' : ''}" data-action="ai-toggle-src-id" data-id="${escapeHtml(pid)}">
                          <span>${isSel ? '☑' : '☐'}</span>
                          <span style="flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(p.name || pid)}</span>
                          <span class="nnpr-badge nnpr-badge-muted">~${estimateTokens(p.content || '')}t</span>
                        </div>`;
                    })
                    .join('')}
                </div>
              </div>`
            : ''
        }

        <textarea class="nnpr-textarea" id="nnpr-ai-extra-source" style="min-height:70px;" placeholder="（选填）也可以直接粘贴外部 TXT 或一段长预设原文让 AI 自动拆分/修改...">${escapeHtml(
          state.aiExtraSourceText
        )}</textarea>

        <textarea class="nnpr-textarea" id="nnpr-ai-instruction" style="min-height:66px;" placeholder="告诉 AI 怎么改（例如：按文风/防抢话/格式规则自动拆成几条；或者帮我精简去重、顺便补一条防总结的规则）...">${escapeHtml(
          state.aiInstruction
        )}</textarea>

        ${(() => {
          const m = calcAiPreSendTokens();
          const cls = m.total >= 12000 ? 'danger' : m.total >= 6000 ? 'warn' : '';
          const badge =
            m.total >= 12000
              ? '🚨 偏长预警（>12000t，建议减少勾选条目）'
              : m.total >= 6000
              ? '⚠️ 较长提醒（>6000t，注意模型上下文与费用）'
              : '✅ 上下文轻量';
          return `<div class="nnpr-tok-meter ${cls}" id="nnpr-ai-tok-meter">
            <span>📊 发送前预估：<b>~${m.total} tok</b>（已选 ${m.pickedTok} + 参考 ${m.refTok} + 粘贴/指令 ${m.extraTok + m.instTok} + 系统 ~${m.sysTok}）</span>
            <span>${badge}</span>
          </div>`;
        })()}

        <div style="display:flex; flex-direction:column; gap:7px; padding:8px 10px; border-radius:12px; background:var(--nn-bg-soft); border:1px solid var(--nn-border);">
          <div style="font-size:12px; font-weight:600;">🔌 选择本次调用接口（点击即切）</div>
          ${renderApiChannelCards('select-quick-api')}
          <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap; padding-top:4px; border-top:1px dashed var(--nn-border);">
            <div class="nnpr-pills" style="flex:1;">
              ${[
                [0, '自动条数'],
                [1, '1条'],
                [2, '2条'],
                [3, '3条'],
                [4, '4条'],
                [5, '5条'],
                [6, '6条'],
              ]
                .map(
                  ([n, lb]) =>
                    `<button type="button" class="nnpr-pill ${Number(state.aiTargetCount) === n ? 'active' : ''}" data-action="set-ai-target-count" data-val="${n}">${lb}</button>`
                )
                .join('')}
            </div>
            ${
              state.aiIsGenerating
                ? `<button type="button" class="nnpr-btn nnpr-btn-danger" data-action="ai-stop">⏹ 停止</button>`
                : `<button type="button" class="nnpr-btn nnpr-btn-primary" data-action="ai-run">✨ 开始生成</button>`
            }
          </div>
        </div>
        <div class="nnpr-toolbar" style="justify-content:flex-start;">
        ${
          state.store.syncSharedBanned && state.sharedBannedSets.length > 0
            ? `<label style="display:inline-flex; align-items:center; gap:5px; font-size:12px; cursor:pointer; margin-left:4px;" title="从宁宁全家桶共享禁词库（ning_shared_banned_v1）附带去 AI 味参考约束">
                <input type="checkbox" id="nnpr-chk-ai-shared-banned" ${state.store.aiAttachSharedBanned ? 'checked' : ''} />
                <span>🧼 附带全家桶共享禁词</span>
              </label>`
            : ''
          }
        </div>

        ${state.aiRetryStatus ? `<div class="nnpr-muted">🔄 ${escapeHtml(state.aiRetryStatus)}</div>` : ''}
        ${
          state.aiLastError
            ? `<div style="padding:8px 10px; border-radius:9px; background:rgba(255,95,115,0.14); border:1px solid rgba(255,95,115,0.45); font-size:12px;">⚠️ ${escapeHtml(
                state.aiLastError
              )}</div>`
            : ''
        }
      </div>

      ${
        state.aiCards.length > 0
          ? `<div class="nnpr-card">
              <div class="nnpr-toolbar" style="justify-content:space-between;">
                <strong>🧩 已自动拆分出 ${state.aiCards.length} 条卡片（已选 ${selCardCount} 条）</strong>
                <div style="display:flex; gap:5px;">
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="ai-cards-toggle-all">${selCardCount === state.aiCards.length ? '全不选' : '全选'}</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="ai-cards-copy-txt">📋 复制已选 TXT</button>
                </div>
              </div>
              <div style="display:flex; flex-direction:column; gap:6px;">
                <select class="nnpr-select" id="nnpr-ai-write-target">
                  ${state.allNames
                    .map(
                      (n) =>
                        `<option value="${escapeHtml(n)}" ${n === writeTarget ? 'selected' : ''}>写入目标预设：${escapeHtml(
                          n
                        )}${n === state.currentPreset ? '（当前）' : ''}</option>`
                    )
                    .join('')}
                </select>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                  <select class="nnpr-select" id="nnpr-ai-write-mode" style="flex:1; min-width:190px;">
                    <option value="keep_new" ${state.aiWriteMode === 'keep_new' ? 'selected' : ''}>🛡️ 保留原版 + 新增修改版（推荐，最安全）</option>
                    <option value="similar_new" ${state.aiWriteMode === 'similar_new' ? 'selected' : ''}>✨ 参考写类似内容（原版不动，独立新增）</option>
                    <option value="overwrite" ${state.aiWriteMode === 'overwrite' ? 'selected' : ''}>✏️ 覆盖同名原条目（覆盖前自动存历史记录）</option>
                  </select>
                  ${
                    state.aiWriteMode === 'keep_new'
                      ? `<input type="text" class="nnpr-input" id="nnpr-ai-version-tag" style="width:120px;" placeholder="版本后缀" value="${escapeHtml(state.aiVersionTag)}" title="自动加在修改版标题后面的标签，如 修改版 / v2" />`
                      : ''
                  }
                </div>
                ${renderBaiBaiGroupPicker('ai-write', state.aiWriteBaiBaiChoice, state.aiWriteBaiBaiNewName, [writeTarget], false)}
                <button type="button" class="nnpr-btn nnpr-btn-primary" style="width:100%;" data-action="ai-write-selected" ${
                  selCardCount === 0 ? 'disabled' : ''
                }>📥 一键将勾选的 ${selCardCount} 条写入目标预设</button>
              </div>
              <div style="display:flex; flex-direction:column; gap:8px; margin-top:4px;">
                ${state.aiCards
                  .map(
                    (c, idx) => `
                    <div style="padding:10px; border-radius:11px; border:1px solid var(--nn-border); background:var(--nn-bg-soft); display:flex; flex-direction:column; gap:6px;">
                      <div class="nnpr-toolbar" style="justify-content:space-between;">
                        <label style="display:flex; align-items:center; gap:6px; flex:1; min-width:140px; cursor:pointer;">
                          <input type="checkbox" class="nnpr-ai-card-chk" data-idx="${idx}" ${c.selected ? 'checked' : ''} />
                          <input type="text" class="nnpr-input nnpr-ai-card-field" data-idx="${idx}" data-field="name" value="${escapeHtml(c.name)}" style="flex:1; padding:4px 8px;" />
                        </label>
                        <span class="nnpr-badge nnpr-badge-muted">~${estimateTokens(c.content)}t</span>
                      </div>
                      <div class="nnpr-toolbar">
                        <select class="nnpr-select nnpr-ai-card-field" data-idx="${idx}" data-field="role" style="width:auto; padding:4px 8px; font-size:12px;">
                          <option value="system" ${c.role === 'system' ? 'selected' : ''}>⚙️ System</option>
                          <option value="user" ${c.role === 'user' ? 'selected' : ''}>👤 User</option>
                          <option value="assistant" ${c.role === 'assistant' ? 'selected' : ''}>🤖 AI</option>
                        </select>
                        <select class="nnpr-select nnpr-ai-card-field" data-idx="${idx}" data-field="posType" style="width:auto; padding:4px 8px; font-size:12px;">
                          <option value="relative" ${c.posType !== 'in_chat' ? 'selected' : ''}>相对位置</option>
                          <option value="in_chat" ${c.posType === 'in_chat' ? 'selected' : ''}>插入 @D</option>
                        </select>
                        ${
                          c.posType === 'in_chat'
                            ? `<input type="number" class="nnpr-input nnpr-ai-card-field" data-idx="${idx}" data-field="depth" value="${c.depth}" style="width:66px; padding:4px 6px; font-size:12px;" title="深度" />
                               <input type="number" class="nnpr-input nnpr-ai-card-field" data-idx="${idx}" data-field="order" value="${c.order}" style="width:74px; padding:4px 6px; font-size:12px;" title="顺序" />`
                            : ''
                        }
                        <label style="display:inline-flex; align-items:center; gap:4px; font-size:12px;">
                          <input type="checkbox" class="nnpr-ai-card-en" data-idx="${idx}" ${c.enabled ? 'checked' : ''} /> 启用
                        </label>
                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="ai-card-big-edit" data-idx="${idx}">🪟 大窗精修</button>
                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="ai-card-bagu-scan" data-idx="${idx}" title="零 Token 本地检测 AI 套话与共享禁词">🩺 体检</button>
                        <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="ai-card-diff" data-idx="${idx}">🔍 对比原条目</button>
                        <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="ai-write-one" data-idx="${idx}">单独写入</button>
                      </div>
                      <textarea class="nnpr-textarea nnpr-ai-card-field" data-idx="${idx}" data-field="content" style="min-height:95px; font-size:12px;">${escapeHtml(
                        c.content
                      )}</textarea>
                    </div>`
                  )
                  .join('')}
              </div>
            </div>`
          : ''
      }

      ${
        state.aiIsGenerating || state.aiRawOutput
          ? `<div class="nnpr-card">
              <div class="nnpr-muted">原始输出预览（流式实时显示）：</div>
              <textarea class="nnpr-textarea" id="nnpr-ai-raw-output" style="min-height:110px; font-size:12px;" readonly>${escapeHtml(
                state.aiRawOutput
              )}</textarea>
            </div>`
          : ''
      }
    `;
  }

  function renderSettingsView() {
    const b = state.store.buttons;
    const sharedApisObj = readSharedJson(SHARED_APIS_KEY);
    const sharedApiCnt = Array.isArray(sharedApisObj?.apis) ? sharedApisObj.apis.length : 0;
    const sharedBannedCnt = state.sharedBannedSets.length;
    return `
      <div class="nnpr-card">
        <div class="nnpr-row" style="padding:0;">
          <strong>🔗 宁宁全家桶共享中枢</strong>
          <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="suite-pull-now">🔄 立即同步</button>
        </div>
        <div class="nnpr-muted">与宁宁人设工坊 / 世界书管理 / 副本工坊实时互通，配一次全套生效；每项均可独立开关。当前共享库：<b>${sharedApiCnt}</b> 个副 API · <b>${sharedBannedCnt}</b> 套禁词补丁。</div>
        <div class="nnpr-row" style="padding:4px 0;">
          <span>🔌 共享副 API 池（ning_shared_apis_v1）</span>
          <div class="nnpr-switch ${state.store.syncSharedApis ? 'on' : ''}" data-action="toggle-suite-sync" data-key="syncSharedApis"></div>
        </div>
        <div class="nnpr-row" style="padding:4px 0;">
          <span>🎨 共享主题 / 毛玻璃 / 字号 / CSS 皮肤</span>
          <div class="nnpr-switch ${state.store.syncSharedAppearance ? 'on' : ''}" data-action="toggle-suite-sync" data-key="syncSharedAppearance"></div>
        </div>
        <div class="nnpr-row" style="padding:4px 0;">
          <span>🧼 共享负面禁词补丁库（供八股体检与 AI 改写）</span>
          <div class="nnpr-switch ${state.store.syncSharedBanned ? 'on' : ''}" data-action="toggle-suite-sync" data-key="syncSharedBanned"></div>
        </div>
        <div class="nnpr-row" style="padding:4px 0;">
          <span>🧲 全家桶悬浮球防重叠自动错开（≥ 56px）</span>
          <div class="nnpr-switch ${state.store.syncFabAutoStagger ? 'on' : ''}" data-action="toggle-suite-sync" data-key="syncFabAutoStagger"></div>
        </div>
      </div>

      <div class="nnpr-card">
        <strong>🫧 毛玻璃与全家桶主题</strong>
        <div class="nnpr-pills">
          ${[
            ['glass-dark', '🫧 夜间毛玻璃'],
            ['glass-ice', '🧊 冰川淡蓝玻璃'],
            ['glass-ios26', '🍏 仿 iOS 26 玻璃'],
            ['dark', '🌙 纯色夜间'],
            ['light', '☀️ 柔和纸书日间'],
          ]
            .map(
              ([val, label]) =>
                `<button type="button" class="nnpr-pill ${
                  state.store.theme === val ? 'active' : ''
                }" data-action="set-theme" data-val="${val}">${label}</button>`
            )
            .join('')}
        </div>
        ${
          GLASS_THEMES.includes(state.store.theme)
            ? `<div style="border-top:1px solid var(--nn-border); padding-top:10px; display:flex; flex-direction:column; gap:8px;">
                <div>
                  <div class="nnpr-muted">毛玻璃不透明度：<b id="nnpr-glass-op-val">${state.store.glassOpacity ?? 38}%</b>（越低越通透）</div>
                  <input type="range" class="nnpr-range" id="nnpr-glass-opacity" min="15" max="85" step="1" value="${
                    state.store.glassOpacity ?? 38
                  }" />
                </div>
                <div>
                  <div class="nnpr-muted">毛玻璃模糊度：<b id="nnpr-glass-blur-val">${state.store.glassBlur ?? 20}px</b></div>
                  <input type="range" class="nnpr-range" id="nnpr-glass-blur" min="4" max="32" step="1" value="${
                    state.store.glassBlur ?? 20
                  }" />
                </div>
              </div>`
            : ''
        }
      </div>

      <div class="nnpr-card">
        <strong>🔤 字体美化与宁宁全家桶公共字体库</strong>
        <div>
          <div class="nnpr-muted">面板字号：<b id="nnpr-font-size-val">${state.store.fontSize ?? 13}px</b></div>
          <input type="range" class="nnpr-range" id="nnpr-font-size" min="12" max="18" step="1" value="${
            state.store.fontSize ?? 13
          }" />
        </div>
        <div class="nnpr-pills">
          ${[
            ['default', '系统默认'],
            ['serif', '优雅衬线'],
            ['round', '柔和圆体'],
            ['mono', '等宽对齐'],
            ['custom', '🌐 外链字体'],
            ['local', '📚 公共字体库'],
          ]
            .map(
              ([val, label]) =>
                `<button type="button" class="nnpr-pill ${
                  (state.store.fontPreset || 'default') === val ? 'active' : ''
                }" data-action="set-font-preset" data-val="${val}">${label}</button>`
            )
            .join('')}
        </div>
        ${
          state.store.fontPreset === 'custom'
            ? `<div style="display:flex; flex-direction:column; gap:6px; border-top:1px solid var(--nn-border); padding-top:8px;">
                <input type="text" class="nnpr-input" id="nnpr-custom-font-url" placeholder="粘贴字体直链 (.woff2/.ttf/.otf) 或 Google Fonts CSS 链接" value="${escapeHtml(
                  state.store.customFontUrl || ''
                )}" />
                <input type="text" class="nnpr-input" id="nnpr-custom-font-name" placeholder="字体名称（如 LXGW WenKai）" value="${escapeHtml(
                  state.store.customFontName || ''
                )}" />
              </div>`
            : ''
        }
        ${
          state.store.fontPreset === 'local'
            ? `<div style="display:flex; flex-direction:column; gap:8px; border-top:1px solid var(--nn-border); padding-top:8px;">
                <div class="nnpr-muted">接入宁宁全家桶统一公共字体库（IndexedDB 独立存储，与人设工坊 / 世界书互通，支持文件夹批量导入与自动去重）。</div>
                <input type="file" id="nnpr-local-font-dir" webkitdirectory directory multiple style="display:none;" />
                <input type="file" id="nnpr-local-font-file" accept=".ttf,.otf,.woff2,.woff,.ttc,font/ttf,font/otf,font/woff2,font/woff" multiple style="display:none;" />
                <div class="nnpr-toolbar">
                  <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="pick-font-dir">📂 导入字体文件夹</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="pick-font-files">📁 批量选字体</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="refresh-shared-fonts">🔄 刷新</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-danger" data-action="clear-shared-fonts">🗑️ 清空</button>
                </div>
                <label style="display:flex; align-items:flex-start; gap:6px; font-size:12px; cursor:pointer; line-height:1.45;">
                  <input type="checkbox" id="nnpr-chk-sync-shared-font" ${state.store.syncSharedFont === true ? 'checked' : ''} style="margin-top:2px;" />
                  <span>🔗 开启全家桶字体联动同步<br/><span class="nnpr-muted" style="font-size:11px;">勾选后，本插件会跟随其他开启同步的插件一起切字体；关闭则各插件独立使用自己选的字体（共享字体库仍可共用）</span></span>
                </label>
                ${
                  state.sharedFonts.length > 0
                    ? `<div class="nnpr-font-shelf">
                        ${state.sharedFonts
                          .map((f) => {
                            const isAct = state.store.localFontId === f.id;
                            const mb = f.size ? ` (${(f.size / 1048576).toFixed(1)}MB)` : '';
                            return `<span class="nnpr-font-chip ${isAct ? 'active' : ''}" data-action="select-shared-font" data-id="${escapeHtml(f.id)}">
                              <span>${isAct ? '✓ ' : ''}${escapeHtml(f.displayName)}${mb}</span>
                              <button type="button" class="nnpr-font-chip-del" data-action="del-shared-font" data-id="${escapeHtml(f.id)}" title="从公共库删除">✕</button>
                            </span>`;
                          })
                          .join('')}
                      </div>`
                    : `<div class="nnpr-muted">公共字体库暂时为空，点上方按钮导入字体文件夹或批量选择字体文件即可。</div>`
                }
              </div>`
            : ''
        }
      </div>

      <div class="nnpr-card">
        <strong>🖌️ 自定义 CSS 皮肤槽位 & AI 美化说明</strong>
        <div class="nnpr-muted">可保存多套自定义 CSS 皮肤随时一键切换；也可以直接把美化需求文档发给 AI 让它帮你写专属皮肤。</div>
        ${
          (state.store.customCssSlots || []).length > 0
            ? `<div class="nnpr-font-shelf">
                ${state.store.customCssSlots
                  .map((sl) => {
                    const isAct = state.store.activeCssSlotId === sl.id;
                    return `<span class="nnpr-font-chip ${isAct ? 'active' : ''}" data-action="apply-css-slot" data-id="${escapeHtml(sl.id)}">
                      <span>${isAct ? '✓ ' : '🎨 '}${escapeHtml(sl.name)}</span>
                      <button type="button" class="nnpr-font-chip-del" data-action="del-css-slot" data-id="${escapeHtml(sl.id)}" title="删除皮肤槽位">✕</button>
                    </span>`;
                  })
                  .join('')}
              </div>`
            : ''
        }
        <div class="nnpr-toolbar">
          <input type="text" class="nnpr-input" id="nnpr-css-slot-name" placeholder="给这套皮肤起个名字（如：奶油樱花粉）" value="${escapeHtml(
            state.cssSlotNameInput || ''
          )}" style="flex:1; min-width:150px;" />
          <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="save-css-slot">💾 存为皮肤槽位</button>
          <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="clear-custom-css">🧹 清空当前</button>
        </div>
        <textarea class="nnpr-textarea" id="nnpr-custom-css-ta" style="min-height:90px; font-family:ui-monospace,SFMono-Regular,Consolas,monospace; font-size:12px;" placeholder="/* 在此粘贴纯 CSS，作用域建议写在 #${ROOT_ID} 下，实时生效 */">${escapeHtml(
          state.store.customCss || ''
        )}</textarea>
        <div class="nnpr-toolbar">
          <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="copy-ai-theme-md">📋 复制 AI 美化需求.md</button>
          <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="export-ai-theme-md">📥 导出 AI 美化需求.md</button>
        </div>
      </div>

      <div class="nnpr-card">
        <strong>入口按钮位置</strong>
        <div class="nnpr-row" style="padding:4px 0;">
          <span>🪄 魔法棒菜单（默认）</span>
          <div class="nnpr-switch ${b.wand ? 'on' : ''}" data-action="toggle-btn-pos" data-key="wand"></div>
        </div>
        <div class="nnpr-row" style="padding:4px 0;">
          <span>🧩 拓展页面折叠栏</span>
          <div class="nnpr-switch ${b.extension ? 'on' : ''}" data-action="toggle-btn-pos" data-key="extension"></div>
        </div>
        <div class="nnpr-row" style="padding:4px 0;">
          <span>🫧 屏幕悬浮球</span>
          <div class="nnpr-switch ${b.floating ? 'on' : ''}" data-action="toggle-btn-pos" data-key="floating"></div>
        </div>
        <div class="nnpr-row" style="padding:4px 0; border-top:1px dashed var(--nn-border); margin-top:4px; padding-top:8px;">
          <span>📌 记住上次停留的预设与标签页</span>
          <div class="nnpr-switch ${state.store.rememberLastView ? 'on' : ''}" data-action="toggle-remember-view"></div>
        </div>
        ${
          b.floating
            ? `<div style="border-top:1px solid var(--nn-border); padding-top:10px;">
                <div class="nnpr-muted" style="margin-bottom:6px;">悬浮球可直接拖动并自动贴边半隐身，也可用下方按钮微调：</div>
                <div class="nnpr-toolbar" style="margin-bottom:6px;">
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="float-corner" data-corner="tl">左上</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="float-corner" data-corner="tr">右上</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="float-corner" data-corner="bl">左下</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="float-corner" data-corner="br">右下</button>
                </div>
                <div class="nnpr-toolbar" style="margin-bottom:10px;">
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="float-nudge" data-dir="up">↑ 上</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="float-nudge" data-dir="down">↓ 下</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="float-nudge" data-dir="left">← 左</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="float-nudge" data-dir="right">→ 右</button>
                </div>
                <div class="nnpr-muted" style="margin-bottom:6px;">悬浮球图标（点击速选或自定义 Emoji）：</div>
                <div class="nnpr-toolbar" style="margin-bottom:8px;">
                  ${['🧵', '🎀', '🫧', '🌙', '✨', '🦋']
                    .map(
                      (ic) =>
                        `<button type="button" class="nnpr-btn nnpr-btn-sm ${
                          (state.store.floatingIcon || '🧵') === ic ? 'nnpr-btn-primary' : ''
                        }" data-action="float-icon" data-icon="${ic}">${ic}</button>`
                    )
                    .join('')}
                  <input type="text" class="nnpr-input" id="nnpr-float-icon-input" value="${escapeHtml(
                    state.store.floatingIcon || '🧵'
                  )}" placeholder="自定义" style="width:68px; padding:4px 8px; font-size:12px;" />
                </div>
                <div style="display:flex; flex-direction:column; gap:6px;">
                  <div>
                    <div class="nnpr-muted">悬浮球大小：<b id="nnpr-float-size-val">${state.store.floatingSize ?? 44}px</b></div>
                    <input type="range" class="nnpr-range" id="nnpr-float-size" min="34" max="60" step="1" value="${
                      state.store.floatingSize ?? 44
                    }" />
                  </div>
                  <div>
                    <div class="nnpr-muted">贴边闲置透明度：<b id="nnpr-float-idle-val">${state.store.floatingIdleOpacity ?? 30}%</b></div>
                    <input type="range" class="nnpr-range" id="nnpr-float-idle-op" min="10" max="85" step="1" value="${
                      state.store.floatingIdleOpacity ?? 30
                    }" />
                  </div>
                  <div>
                    <div class="nnpr-muted">贴边藏匿深度：<b id="nnpr-float-tuck-val">${state.store.floatingTuckDepth ?? 55}%</b>（越高缩进屏幕边缘越多）</div>
                    <input type="range" class="nnpr-range" id="nnpr-float-tuck" min="0" max="80" step="5" value="${
                      state.store.floatingTuckDepth ?? 55
                    }" />
                  </div>
                </div>
              </div>`
            : ''
        }
      </div>

      <div class="nnpr-card">
        <strong>🔌 主 / 副 API 快捷切换</strong>
        <div class="nnpr-muted">手机端一键点选切换线团与 AI 工坊当前使用的接口，无需下拉框。</div>
        ${renderApiChannelCards('select-quick-api')}
      </div>

      <div class="nnpr-card">
        <strong>🚀 打开插件默认页面</strong>
        <div class="nnpr-muted">手机端建议设为「直达当前启用预设条目页」，打开就能关开小剧场和改条目。</div>
        <div class="nnpr-pills">
          ${[
            ['home', '🏠 打开主页'],
            ['active_subpresets', '📌 直达当前预设·子预设'],
            ['active_prompts', '📋 直达当前预设·条目页'],
            ['remember', '🕒 记住上次离开'],
          ]
            .map(
              ([val, label]) =>
                `<button type="button" class="nnpr-pill ${
                  (state.store.openDefaultMode || 'home') === val ? 'active' : ''
                }" data-action="set-open-default-mode" data-val="${val}">${label}</button>`
            )
            .join('')}
        </div>
      </div>

      <div class="nnpr-card">
        <strong>🛸 外星飞船总控舱（6 件套统一协议）</strong>
        <div class="nnpr-muted" style="margin:4px 0 8px;">6 件套共享同一个飞船悬浮球与外观主题；支持「7px 极细边条」深缩贴边，关掉后彻底隐藏飞船。</div>
        <div style="display:flex; flex-direction:column; gap:8px; font-size:13px;">
          <label style="display:flex; align-items:center; gap:7px; cursor:pointer;">
            <input type="checkbox" id="nnpr-ufo-enabled" ${getSharedUfoConfig().enabled ? 'checked' : ''} /> 启用「外星飞船」全家桶总悬浮球
          </label>
          <label style="display:flex; align-items:center; gap:7px; cursor:pointer;">
            <input type="checkbox" id="nnpr-ufo-hide-single" ${getSharedUfoConfig().hideSingleFabs ? 'checked' : ''} /> 开启飞船时自动隐藏本插件独立悬浮球
          </label>
          <label style="display:flex; align-items:center; gap:7px; cursor:pointer;">
            <input type="checkbox" id="nnpr-ufo-show-hdr" ${getSharedUfoConfig().showHeaderUfoBtn !== false ? 'checked' : ''} /> 显示顶栏 🛸 外星传送快捷按钮
          </label>
          <div>
            <div class="nnpr-muted" style="margin-bottom:5px;">悬浮球形态：</div>
            <div class="nnpr-pills">
              ${[
                ['strip', '📏 极细边条'],
                ['ufo', '🛸 半透明飞船'],
              ]
                .map(
                  ([val, label]) =>
                    `<button type="button" class="nnpr-pill ${
                      getSharedUfoConfig().fabStyle === val ? 'active' : ''
                    }" data-action="set-ufo-fab-style" data-val="${val}">${label}</button>`
                )
                .join('')}
            </div>
          </div>
          <div>
            <div class="nnpr-muted" style="margin-bottom:5px;">小飞船单击行为：</div>
            <div class="nnpr-pills">
              ${[
                ['menu', '🛸 完整总控舱'],
                ['mini', '🧩 极简 6 格快开'],
                ['quick', '⚡ 直达常用插件'],
              ]
                .map(
                  ([val, label]) =>
                    `<button type="button" class="nnpr-pill ${
                      getSharedUfoConfig().clickMode === val ? 'active' : ''
                    }" data-action="set-ufo-click-mode" data-val="${val}">${label}</button>`
                )
                .join('')}
            </div>
          </div>
          <div>
            <div class="nnpr-muted" style="margin-bottom:5px;">小飞船默认打开插件：</div>
            <div class="nnpr-pills">
              ${[
                ['nnwb', '📚 世界书'],
                ['nnpr', '🧩 预设'],
                ['nnps', '✨ 人设工坊'],
                ['nnch', '💬 聊天管家'],
                ['nnus', '🪪 自设管家'],
                ['nnbx', '💭 摸鱼小窗'],
              ]
                .map(
                  ([val, label]) =>
                    `<button type="button" class="nnpr-pill ${
                      getSharedUfoConfig().quickTarget === val ? 'active' : ''
                    }" data-action="set-ufo-quick-target" data-val="${val}">${label}</button>`
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="nnpr-card">
        <strong>🙈 子预设名称隐私遮罩</strong>
        <div class="nnpr-muted">在外面打开怕社死时开启～开启后全部子方案名自动遮罩，点小眼睛临时偷看，关闭面板后自动重新遮罩；正常模式下点小眼睛也可单独打码某一条。</div>
        <div class="nnpr-pills">
          ${[
            ['none', '👁️ 正常显示'],
            ['blur', '🫧 马赛克模糊'],
            ['first', '🔤 只显首字'],
            ['hidden', '🔒 完全隐藏'],
          ]
            .map(
              ([val, label]) =>
                `<button type="button" class="nnpr-pill ${
                  (state.store.presetMaskMode || 'none') === val ? 'active' : ''
                }" data-action="set-preset-mask" data-val="${val}">${label}</button>`
            )
            .join('')}
        </div>
      </div>

      <div class="nnpr-card">
        <strong>🛡️ 安全备份（默认严禁导出任何 API Key / 反代 / 聊天隐私）</strong>
        <div style="padding:8px 10px; border-radius:10px; background:rgba(255,180,50,0.13); border:1px solid rgba(255,180,50,0.45); font-size:12px; line-height:1.5;">
          <b style="color:#ff6b81;">🚨 隐私安全强提醒：</b>默认导出绝不含 API Key。切勿将含 Key 的备份文件/文本发给任何人、截图或上传到公开群/网盘，否则 API 额度会被盗刷！
        </div>
        <div class="nnpr-muted">手机端独立浏览器若拦截下载，直接用「复制备份文本」存备忘录即可。</div>
        <label style="display:flex; align-items:flex-start; gap:7px; font-size:12px; cursor:pointer; padding:7px 9px; border-radius:9px; background:${
          state.includeApiKeyInBackup ? 'rgba(255,95,115,0.18)' : 'var(--nn-bg-soft)'
        }; border:1px solid ${state.includeApiKeyInBackup ? 'rgba(255,95,115,0.65)' : 'var(--nn-border)'};">
          <input type="checkbox" id="nnpr-backup-inc-keys" ${state.includeApiKeyInBackup ? 'checked' : ''} style="margin-top:2px;" />
          <span>同时导出自定义副 API 配置（含明文 API Key，导出后将自动取消勾选）<br/><b style="color:#ff6b81;">⚠️ 仅限本人私密设备留存，绝不可外传或上传公开平台！</b></span>
        </label>
        <div class="nnpr-toolbar">
          <button type="button" class="nnpr-btn ${state.includeApiKeyInBackup ? 'nnpr-btn-danger' : 'nnpr-btn-primary'}" data-action="export-backup">${
            state.includeApiKeyInBackup ? '⚠️ 导出含明文 Key 私密备份（切勿外传）' : '导出安全 JSON 文件'
          }</button>
          <button type="button" class="nnpr-btn ${state.includeApiKeyInBackup ? 'nnpr-btn-danger' : ''}" data-action="copy-backup-text">${
            state.includeApiKeyInBackup ? '⚠️ 复制含明文 Key（切勿外传）' : '📋 复制安全备份文本'
          }</button>
          <button type="button" class="nnpr-btn" data-action="import-backup">导入 JSON 文件</button>
          <button type="button" class="nnpr-btn" data-action="toggle-paste-import">📥 粘贴文本导入</button>
          <button type="button" class="nnpr-btn" data-action="suite-bundle-export">📦 全家桶合体安全备份</button>
          <button type="button" class="nnpr-btn" data-action="suite-bundle-import">📥 导入全家桶合体备份</button>
          <input type="file" id="nnpr-import-file" accept=".json" style="display:none;" />
        </div>
        ${
          state.showPasteImport
            ? `<div style="display:flex; flex-direction:column; gap:8px; margin-top:6px;">
                <textarea class="nnpr-textarea" id="nnpr-paste-import-ta" style="min-height:110px;" placeholder="把之前复制的备份 JSON 粘贴到这里...">${escapeHtml(
                  state.pasteImportText
                )}</textarea>
                <div class="nnpr-toolbar" style="justify-content:flex-end;">
                  <button type="button" class="nnpr-btn nnpr-btn-sm" data-action="toggle-paste-import">取消</button>
                  <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-action="confirm-paste-import">确认导入</button>
                </div>
              </div>`
            : ''
        }
      </div>
    `;
  }

  function bindRootDelegatedEvents(root) {
    root.addEventListener('click', (e) => {
      if (e.target.id === 'nnpr-backdrop') {
        closeModal(true);
        return;
      }
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;

      if (action === 'close-modal') closeModal();
      else if (action === 'cycle-theme') cycleTheme();
      else if (action === 'go-settings') {
        state.view = 'settings';
        renderModalContent(false);
      } else if (action === 'go-cross') {
        state.view = 'cross';
        initCrossViewDefaults();
        if (state.crossTab === 'wb') initCrossWbTab();
        renderModalContent(false);
      } else if (action === 'back-home') {
        flushPromptPatches();
        state.suiteMenuOpen = false;
        state.view = 'home';
        state.editingSubPreset = null;
        state.copyPanelId = null;
        state.creatingPrompt = null;
        state.batchSelectMode = false;
        state.batchSelectedIds.clear();
        state.batchCopyOpen = false;
        state.editingFolder = null;
        refreshPresetsLite();
        renderModalContent(false);
      } else if (action === 'home-refresh') {
        refreshPresetsLite();
        notify('已刷新预设列表', 'info');
        renderModalContent(true);
      } else if (action === 'clear-home-search') {
        state.homeSearch = '';
        state.allPresetsLimit = PAGE_SIZE;
        renderModalContent(false);
      } else if (action === 'toggle-home-sec') {
        const sec = target.dataset.sec;
        state.homeCollapsed[sec] = !state.homeCollapsed[sec];
        if (sec === 'all') state.allPresetsLimit = PAGE_SIZE;
        renderModalContent(true);
      } else if (action === 'load-more-presets') {
        state.allPresetsLimit += PAGE_SIZE;
        renderModalContent(true);
      } else if (action === 'load-preset') {
        switchLoadedPreset(target.dataset.preset);
      } else if (action === 'toggle-fav') {
        toggleFavoritePreset(target.dataset.preset);
      } else if (action === 'move-fav-up') {
        moveFavoritePreset(target.dataset.preset, -1);
      } else if (action === 'move-fav-down') {
        moveFavoritePreset(target.dataset.preset, 1);
      } else if (action === 'open-preset') {
        openPreset(target.dataset.preset);
      } else if (action === 'preset-tab') {
        if (state.view === 'preset' && state.presetTab === 'prompts') {
          state.promptsScrollTop = root.querySelector('#nnpr-body')?.scrollTop || 0;
        }
        state.presetTab = target.dataset.tab;
        state.editingSubPreset = null;
        state.copyPanelId = null;
        state.creatingPrompt = null;
        state.batchSelectMode = false;
        state.batchSelectedIds.clear();
        state.batchCopyOpen = false;
        state.editingFolder = null;
        renderModalContent(false);
      } else if (action === 'regex-filter') {
        state.regexFilter = target.dataset.val;
        renderModalContent(false);
      } else if (action === 'regex-toggle') {
        toggleRegexEnabled(target.dataset.id);
      } else if (action === 'regex-new-open') {
        if (state.creatingRegex) {
          state.creatingRegex = null;
          renderModalContent(true);
        } else {
          startNewRegex();
        }
      } else if (action === 'regex-new-cancel') {
        state.creatingRegex = null;
        renderModalContent(true);
      } else if (action === 'regex-new-tpl') {
        applyNewRegexTemplate(target.dataset.tpl);
      } else if (action === 'regex-new-submit') {
        submitNewRegex();
      } else if (action === 'regex-toggle-edit') {
        const id = target.dataset.id;
        if (state.expandedRegexIds.has(id)) state.expandedRegexIds.delete(id);
        else state.expandedRegexIds.add(id);
        renderModalContent(true);
      } else if (action === 'regex-save') {
        saveRegexDraft(target.dataset.id);
      } else if (action === 'regex-move-top') {
        moveRegexToEdge(target.dataset.id, 'top');
      } else if (action === 'regex-move-bottom') {
        moveRegexToEdge(target.dataset.id, 'bottom');
      } else if (action === 'regex-move-up') {
        moveRegex(target.dataset.id, -1);
      } else if (action === 'regex-move-down') {
        moveRegex(target.dataset.id, 1);
      } else if (action === 'regex-toggle-copy') {
        const id = target.dataset.id;
        if (state.regexCopyPanelId === id) {
          state.regexCopyPanelId = null;
        } else {
          state.regexCopyPanelId = id;
          state.regexCopyTargetSearch = '';
          state.regexCopyTargets.clear();
          refreshPresetsLite();
        }
        renderModalContent(true);
      } else if (action === 'regex-close-copy') {
        state.regexCopyPanelId = null;
        renderModalContent(true);
      } else if (action === 'regex-dup-below') {
        duplicateRegexBelow(target.dataset.id);
      } else if (action === 'regex-copy-text') {
        copyRegexAsPlainText(target.dataset.id);
      } else if (action === 'regex-toggle-copy-target') {
        const t = target.dataset.target;
        if (state.regexCopyTargets.has(t)) state.regexCopyTargets.delete(t);
        else state.regexCopyTargets.add(t);
        renderModalContent(true);
      } else if (action === 'regex-confirm-copy') {
        copyRegexToTargetPresets(target.dataset.id);
      } else if (action === 'regex-delete') {
        deleteSingleRegex(target.dataset.id);
      } else if (action === 'regex-toggle-batch') {
        state.regexBatchMode = !state.regexBatchMode;
        state.regexBatchSelectedIds.clear();
        state.regexBatchCopyOpen = false;
        state.creatingRegex = null;
        state.regexCopyPanelId = null;
        renderModalContent(true);
      } else if (action === 'regex-toggle-batch-id') {
        const id = target.dataset.id;
        if (state.regexBatchSelectedIds.has(id)) state.regexBatchSelectedIds.delete(id);
        else state.regexBatchSelectedIds.add(id);
        renderModalContent(true);
      } else if (action === 'regex-batch-all') {
        const q = state.regexSearch.trim().toLowerCase();
        state.regexes.forEach((r) => {
          const on = isRegexEnabled(r);
          if (state.regexFilter === 'on' && !on) return;
          if (state.regexFilter === 'off' && on) return;
          if (
            q &&
            !getRegexName(r).toLowerCase().includes(q) &&
            !getRegexFind(r).toLowerCase().includes(q) &&
            !getRegexReplace(r).toLowerCase().includes(q)
          ) {
            return;
          }
          state.regexBatchSelectedIds.add(getRegexId(r));
        });
        renderModalContent(true);
      } else if (action === 'regex-batch-none') {
        state.regexBatchSelectedIds.clear();
        renderModalContent(true);
      } else if (action === 'regex-batch-op') {
        batchModifyRegexes(target.dataset.op);
      } else if (action === 'regex-batch-del') {
        batchDeleteRegexes();
      } else if (action === 'regex-toggle-batch-copy') {
        state.regexBatchCopyOpen = !state.regexBatchCopyOpen;
        if (state.regexBatchCopyOpen) {
          state.regexBatchCopySearch = '';
          state.regexBatchCopyTargets.clear();
          refreshPresetsLite();
        }
        renderModalContent(true);
      } else if (action === 'regex-toggle-batch-copy-target') {
        const t = target.dataset.target;
        if (state.regexBatchCopyTargets.has(t)) state.regexBatchCopyTargets.delete(t);
        else state.regexBatchCopyTargets.add(t);
        renderModalContent(true);
      } else if (action === 'regex-confirm-batch-copy') {
        batchCopyRegexesToPresets();
      } else if (action === 'prompt-refresh') {
        refreshCurrentPreset(true);
      } else if (action === 'new-prompt-open') {
        if (state.creatingPrompt) {
          state.creatingPrompt = null;
          renderModalContent(true);
        } else {
          startNewPrompt();
        }
      } else if (action === 'new-prompt-cancel') {
        state.creatingPrompt = null;
        renderModalContent(true);
      } else if (action === 'new-prompt-tpl') {
        applyNewPromptTemplate(target.dataset.tpl);
      } else if (action === 'new-prompt-submit') {
        submitNewPrompt();
      } else if (action === 'new-prompt-mode') {
        if (state.creatingPrompt) {
          state.creatingPrompt.mode = target.dataset.mode === 'batch' ? 'batch' : 'single';
          if (state.creatingPrompt.mode === 'batch' && state.creatingPrompt.batchRawText && !state.creatingPrompt.batchItems.length) {
            refreshBatchNewPreview();
          }
          renderModalContent(true);
        }
      } else if (action === 'batch-new-split-mode') {
        if (state.creatingPrompt) {
          state.creatingPrompt.batchSplitMode = target.dataset.val || 'smart';
          refreshBatchNewPreview();
          renderModalContent(true);
        }
      } else if (action === 'batch-new-refresh') {
        refreshBatchNewPreview();
        renderModalContent(true);
      } else if (action === 'batch-new-select-all') {
        if (state.creatingPrompt && Array.isArray(state.creatingPrompt.batchItems)) {
          state.creatingPrompt.batchItems.forEach((it) => { it.selected = true; });
          renderModalContent(true);
        }
      } else if (action === 'batch-new-select-none') {
        if (state.creatingPrompt && Array.isArray(state.creatingPrompt.batchItems)) {
          state.creatingPrompt.batchItems.forEach((it) => { it.selected = false; });
          renderModalContent(true);
        }
      } else if (action === 'batch-new-submit') {
        submitBatchNewPrompts();
      } else if (action === 'copy-text-full') {
        copyPromptAsPlainText(target.dataset.id, 'full');
      } else if (action === 'copy-text-only') {
        copyPromptAsPlainText(target.dataset.id, 'content');
      } else if (action === 'delete-prompt') {
        deleteSinglePrompt(target.dataset.id);
      } else if (action === 'toggle-sort-mode') {
        state.sortMode = !state.sortMode;
        if (state.sortMode) {
          state.batchSelectMode = false;
          state.expandedPromptActionId = '';
        }
        renderModalContent(true);
      } else if (action === 'undo-reorder') {
        undoLastReorder();
      } else if (action === 'sort-move-up') {
        movePromptAdjacentVisible(target.dataset.id, -1);
      } else if (action === 'sort-move-down') {
        movePromptAdjacentVisible(target.dataset.id, 1);
      } else if (action === 'open-move-to-modal') {
        openMoveToPositionModal([target.dataset.id]);
      } else if (action === 'batch-move-to') {
        openMoveToPositionModal(Array.from(state.batchSelectedIds));
      } else if (action === 'toggle-batch-mode') {
        state.batchSelectMode = !state.batchSelectMode;
        if (state.batchSelectMode) state.sortMode = false;
        state.batchSelectedIds.clear();
        state.batchCopyOpen = false;
        state.creatingPrompt = null;
        state.copyPanelId = null;
        renderModalContent(true);
      } else if (action === 'toggle-batch-id') {
        const id = target.dataset.id;
        if (state.batchSelectedIds.has(id)) state.batchSelectedIds.delete(id);
        else state.batchSelectedIds.add(id);
        renderModalContent(true);
      } else if (action === 'batch-select-all') {
        const pData = getPresetStoreData(state.currentPreset);
        const lockedSet = new Set(pData.lockedIds);
        const q = state.promptSearch.trim().toLowerCase();
        state.prompts.forEach((item) => {
          const pid = getPromptId(item);
          if (state.promptFilter === 'on' && !item.enabled) return;
          if (state.promptFilter === 'off' && item.enabled) return;
          if (state.promptFilter === 'locked' && !lockedSet.has(pid)) return;
          if (state.promptFilter === 'in_chat' && getPromptPositionInfo(item).type !== 'in_chat') return;
          if (state.promptFilter === 'system' && !isProtectedPrompt(item)) return;
          if (q && !(item.name || '').toLowerCase().includes(q) && !(item.content || '').toLowerCase().includes(q)) return;
          state.batchSelectedIds.add(pid);
        });
        renderModalContent(true);
      } else if (action === 'batch-select-none') {
        state.batchSelectedIds.clear();
        renderModalContent(true);
      } else if (action === 'batch-op') {
        batchModifyPrompts(target.dataset.op);
      } else if (action === 'batch-copy-txt') {
        copySelectedPromptsAsTxt();
      } else if (action === 'batch-export-txt') {
        exportSelectedPromptsAsTxt();
      } else if (action === 'batch-send-ai') {
        sendSelectedPromptsToAiStudio();
      } else if (action === 'batch-delete') {
        batchDeletePrompts();
      } else if (action === 'toggle-batch-copy') {
        state.batchCopyOpen = !state.batchCopyOpen;
        if (state.batchCopyOpen) {
          state.batchCopySearch = '';
          state.batchCopyTargets.clear();
          refreshPresetsLite();
        }
        renderModalContent(true);
      } else if (action === 'toggle-batch-copy-target') {
        const pName = target.dataset.preset;
        if (state.batchCopyTargets.has(pName)) state.batchCopyTargets.delete(pName);
        else {
          state.batchCopyTargets.add(pName);
          loadBaiBaiGroupsForPreset(pName, false).then(() => renderModalContent(true));
        }
        renderModalContent(true);
      } else if (action === 'confirm-batch-copy') {
        batchCopyPromptsToPresets();
      } else if (action === 'folder-new') {
        if (state.editingFolder) {
          state.editingFolder = null;
          renderModalContent(true);
        } else {
          startNewFolder();
        }
      } else if (action === 'folder-edit') {
        startEditFolder(target.dataset.id);
      } else if (action === 'folder-cancel') {
        state.editingFolder = null;
        renderModalContent(true);
      } else if (action === 'folder-save') {
        saveEditingFolder();
      } else if (action === 'folder-del') {
        deleteFolder(target.dataset.id);
      } else if (action === 'folder-toggle-exclusive') {
        if (state.editingFolder) {
          state.editingFolder.exclusive = !state.editingFolder.exclusive;
          renderModalContent(true);
        }
      } else if (action === 'folder-toggle-id') {
        if (state.editingFolder) {
          const id = target.dataset.id;
          if (state.editingFolder.ids.has(id)) state.editingFolder.ids.delete(id);
          else state.editingFolder.ids.add(id);
          renderModalContent(true);
        }
      } else if (action === 'toggle-folder-collapse') {
        toggleFolderCollapse(target.dataset.id);
      } else if (action === 'toggle-folder-master') {
        toggleFolderMaster(target.dataset.id);
      } else if (action === 'folder-move-up') {
        moveFolder(target.dataset.id, -1);
      } else if (action === 'folder-move-down') {
        moveFolder(target.dataset.id, 1);
      } else if (action === 'toggle-baibai-group') {
        const k = String(target.dataset.key || '');
        if (k && state.currentPreset) {
          const pData = getPresetStoreData(state.currentPreset);
          const set = new Set(pData.baibaiExpandedIds || []);
          if (set.has(k)) set.delete(k);
          else set.add(k);
          pData.baibaiExpandedIds = Array.from(set);
          saveStore();
        }
        renderModalContent(true);
      } else if (action === 'toggle-all-groups-fold') {
        if (state.currentPreset) {
          const pData = getPresetStoreData(state.currentPreset);
          const bbInfo = detectBaiBaiPresetGroups(state.currentPreset, state.prompts);
          const targetExpand = target.dataset.expand === '1';
          if (targetExpand) {
            const allBbKeys = bbInfo.groups.map((g) => g.id);
            if (bbInfo.favorites && bbInfo.favorites.size > 0) allBbKeys.push('__bb_fav__');
            pData.baibaiExpandedIds = Array.from(new Set(allBbKeys));
            (pData.folders || []).forEach((f) => { f.collapsed = false; });
          } else {
            pData.baibaiExpandedIds = [];
            (pData.folders || []).forEach((f) => { f.collapsed = true; });
          }
          saveStore();
          renderModalContent(true);
        }
      } else if (action === 'cycle-entry-view-mode') {
        const pData = getPresetStoreData(state.currentPreset);
        const bb = detectBaiBaiPresetGroups(state.currentPreset, state.prompts);
        const modes = [];
        if ((pData.folders || []).length > 0) modes.push('folder');
        if (bb.detected) modes.push('baibai');
        modes.push('flat');
        const curIdx = modes.indexOf(state.store.entryViewMode);
        state.store.entryViewMode = modes[(curIdx + 1) % modes.length];
        saveStore();
        renderModalContent(false);
      } else if (action === 'single-undo') {
        undoSinglePrompt();
      } else if (action === 'cross-tab') {
        state.crossTab = target.dataset.val;
        if (state.crossTab === 'wb') initCrossWbTab();
        renderModalContent(false);
      } else if (action === 'wb-submode') {
        state.wbSubMode = target.dataset.val === 'preset_to_wb' ? 'preset_to_wb' : 'wb_to_preset';
        if (state.wbSubMode === 'preset_to_wb' && state.wbP2wPrompts.length === 0) {
          initCrossWbTab();
        }
        renderModalContent(false);
      } else if (action === 'wb-refresh-names') {
        state.wbAllNames = WB.getAllNames();
        state.wbActiveSet = WB.getActiveNames();
        notify(`已刷新世界书列表（共 ${state.wbAllNames.length} 本）`, 'info');
        renderModalContent(true);
      } else if (action === 'wb-pick-src-book') {
        loadCrossWbSourceEntries(target.dataset.book || '');
      } else if (action === 'wb-toggle-src-entry') {
        const id = target.dataset.id || '';
        if (state.wbSrcSelectedIds.has(id)) state.wbSrcSelectedIds.delete(id);
        else state.wbSrcSelectedIds.add(id);
        renderModalContent(true);
      } else if (action === 'wb-src-sel-on') {
        state.wbSrcSelectedIds.clear();
        state.wbSrcEntries.forEach((e, idx) => {
          if (isWbEntryEnabled(e)) state.wbSrcSelectedIds.add(getWbEntryId(e, idx));
        });
        renderModalContent(true);
      } else if (action === 'wb-src-sel-all') {
        const eq = state.wbSrcEntrySearch.trim().toLowerCase();
        state.wbSrcEntries.forEach((e, idx) => {
          if (!eq || getWbEntryName(e, idx).toLowerCase().includes(eq) || getWbEntryContent(e).toLowerCase().includes(eq)) {
            state.wbSrcSelectedIds.add(getWbEntryId(e, idx));
          }
        });
        renderModalContent(true);
      } else if (action === 'wb-src-sel-none') {
        state.wbSrcSelectedIds.clear();
        renderModalContent(true);
      } else if (action === 'wb-toggle-dst-preset') {
        const pName = target.dataset.preset || '';
        if (state.wbDstPresets.has(pName)) state.wbDstPresets.delete(pName);
        else {
          state.wbDstPresets.add(pName);
          loadBaiBaiGroupsForPreset(pName, false).then(() => {
            if (typeof state.wbW2pBaiBaiChoice === 'string' && state.wbW2pBaiBaiChoice.startsWith('name:')) {
              const targetGrpName = state.wbW2pBaiBaiChoice.slice(5);
              const exists = Array.from(state.wbDstPresets).some((pn) =>
                (state.baibaiGroupsCache[pn]?.groups || []).some((g) => g.name === targetGrpName)
              );
              if (!exists) state.wbW2pBaiBaiChoice = '__auto_wb__';
            }
            renderModalContent(true);
          });
        }
        if (typeof state.wbW2pBaiBaiChoice === 'string' && state.wbW2pBaiBaiChoice.startsWith('name:')) {
          const targetGrpName = state.wbW2pBaiBaiChoice.slice(5);
          const exists = Array.from(state.wbDstPresets).some((pn) =>
            (state.baibaiGroupsCache[pn]?.groups || []).some((g) => g.name === targetGrpName)
          );
          if (!exists) state.wbW2pBaiBaiChoice = '__auto_wb__';
        }
        renderModalContent(true);
      } else if (action === 'wb-run-w2p') {
        executeWbToPresetStitch();
      } else if (action === 'wb-toggle-p2w-entry') {
        const id = target.dataset.id || '';
        if (state.wbP2wSelectedIds.has(id)) state.wbP2wSelectedIds.delete(id);
        else state.wbP2wSelectedIds.add(id);
        renderModalContent(true);
      } else if (action === 'wb-p2w-refresh') {
        state.wbAllNames = WB.getAllNames();
        state.wbActiveSet = WB.getActiveNames();
        if (state.wbP2wPresetName) loadCrossP2wSourcePrompts(state.wbP2wPresetName);
        else renderModalContent(true);
      } else if (action === 'wb-p2w-sel-on') {
        state.wbP2wSelectedIds.clear();
        state.wbP2wPrompts.forEach((p) => {
          if (p.enabled) state.wbP2wSelectedIds.add(getPromptId(p));
        });
        renderModalContent(true);
      } else if (action === 'wb-p2w-sel-all') {
        const pq = state.wbP2wEntrySearch.trim().toLowerCase();
        state.wbP2wPrompts.forEach((p) => {
          if (!pq || (p.name || '').toLowerCase().includes(pq) || (p.content || '').toLowerCase().includes(pq)) {
            state.wbP2wSelectedIds.add(getPromptId(p));
          }
        });
        renderModalContent(true);
      } else if (action === 'wb-p2w-sel-none') {
        state.wbP2wSelectedIds.clear();
        renderModalContent(true);
      } else if (action === 'wb-p2w-target-mode') {
        state.wbP2wTargetMode = target.dataset.val === 'existing' ? 'existing' : 'new';
        renderModalContent(true);
      } else if (action === 'wb-pick-p2w-dst-book') {
        state.wbP2wDstBookName = target.dataset.book || '';
        renderModalContent(true);
      } else if (action === 'wb-run-p2w') {
        executePresetToWbConvert();
      } else if (action === 'cross-regex-run') {
        runCrossRegexCompare();
      } else if (action === 'cross-regex-toggle-diff') {
        const k = target.dataset.key;
        if (state.crossRegexExpandedDiffKeys.has(k)) state.crossRegexExpandedDiffKeys.delete(k);
        else state.crossRegexExpandedDiffKeys.add(k);
        renderModalContent(true);
      } else if (action === 'cross-regex-sync') {
        syncComparedRegexDiff(target.dataset.key, target.dataset.dir);
      } else if (action === 'cross-regex-copy-one') {
        copyMissingComparedRegex(target.dataset.type, Number(target.dataset.idx));
      } else if (action === 'cross-regex-copy-all') {
        copyAllMissingRegexesToTargets();
      } else if (action === 'cross-regex-toggle-same') {
        state.crossRegexSameCollapsed = !state.crossRegexSameCollapsed;
        renderModalContent(true);
      } else if (action === 'cross-mode') {
        state.store.scanConfig.mode = target.dataset.val;
        saveStore();
        initCrossViewDefaults();
        renderModalContent(true);
      } else if (action === 'cross-toggle-scope-preset') {
        const pName = target.dataset.preset;
        const cfg = state.store.scanConfig;
        const arr = cfg.mode === 'blacklist' ? cfg.blacklist : cfg.whitelist;
        const idx = arr.indexOf(pName);
        if (idx >= 0) arr.splice(idx, 1);
        else arr.push(pName);
        saveStore();
        renderModalContent(true);
      } else if (action === 'cross-import-fav') {
        const cfg = state.store.scanConfig;
        const arr = cfg.mode === 'blacklist' ? cfg.blacklist : cfg.whitelist;
        let added = 0;
        (state.store.favorites || []).forEach((n) => {
          if (state.allNames.includes(n) && !arr.includes(n)) {
            arr.push(n);
            added++;
          }
        });
        saveStore();
        notify(`已导入 ${added} 个常用收藏预设`, 'success');
        renderModalContent(true);
      } else if (action === 'cross-clear-list') {
        const cfg = state.store.scanConfig;
        if (cfg.mode === 'blacklist') cfg.blacklist = [];
        else cfg.whitelist = [];
        saveStore();
        notify('已清空当前名单', 'info');
        renderModalContent(true);
      } else if (action === 'cross-toggle-cmp-preset') {
        const n = target.dataset.preset;
        if (state.crossCompareTargets.has(n)) state.crossCompareTargets.delete(n);
        else state.crossCompareTargets.add(n);
        renderModalContent(true);
      } else if (action === 'cross-cmp-all') {
        const pool = getActiveScanPool();
        const selectable = pool.length > 0 ? pool : state.allNames;
        state.crossCompareTargets.clear();
        selectable.forEach((n) => {
          if (n !== state.crossRefPreset) state.crossCompareTargets.add(n);
        });
        renderModalContent(true);
      } else if (action === 'cross-cmp-none') {
        state.crossCompareTargets.clear();
        renderModalContent(true);
      } else if (action === 'cross-run-compare') {
        runCrossCompare();
      } else if (action === 'cross-toggle-diff') {
        const k = target.dataset.key;
        if (state.crossExpandedDiffKeys.has(k)) state.crossExpandedDiffKeys.delete(k);
        else state.crossExpandedDiffKeys.add(k);
        renderModalContent(true);
      } else if (action === 'cross-sync-diff') {
        syncComparedDiff(target.dataset.key, target.dataset.dir);
      } else if (action === 'cross-copy-missing') {
        copyMissingComparedPrompt(target.dataset.type, Number(target.dataset.idx));
      } else if (action === 'cross-copy-all-missing') {
        copyAllMissingToTargets();
      } else if (action === 'cross-toggle-same') {
        state.crossCompareSameCollapsed = !state.crossCompareSameCollapsed;
        renderModalContent(true);
      } else if (action === 'cross-swap-ref-target') {
        swapCrossCompareRefAndTarget();
      } else if (action === 'cross-toggle-group') {
        const g = target.dataset.group;
        if (g && state.crossCompareGroupCollapsed && Object.prototype.hasOwnProperty.call(state.crossCompareGroupCollapsed, g)) {
          state.crossCompareGroupCollapsed[g] = !state.crossCompareGroupCollapsed[g];
          renderModalContent(true);
        }
      } else if (action === 'cross-open-diff-modal') {
        openCrossCompareDiffModal(target.dataset.key);
      } else if (action === 'cross-toggle-preview') {
        const k = target.dataset.key;
        if (state.crossComparePreviewKeys.has(k)) state.crossComparePreviewKeys.delete(k);
        else state.crossComparePreviewKeys.add(k);
        renderModalContent(true);
      } else if (action === 'cross-toggle-diff-chk') {
        const k = target.dataset.key;
        if (state.crossCompareSelectedDiffKeys.has(k)) state.crossCompareSelectedDiffKeys.delete(k);
        else state.crossCompareSelectedDiffKeys.add(k);
        renderModalContent(true);
      } else if (action === 'cross-diff-sel-all') {
        (state.crossCompareResult?.diffs || []).forEach((d) => state.crossCompareSelectedDiffKeys.add(d.key));
        renderModalContent(true);
      } else if (action === 'cross-diff-sel-none') {
        state.crossCompareSelectedDiffKeys.clear();
        renderModalContent(true);
      } else if (action === 'cross-diff-batch-overwrite') {
        batchOverwriteSelectedDiffs();
      } else if (action === 'cross-toggle-missing-chk') {
        const k = target.dataset.key;
        if (state.crossCompareSelectedMissingKeys.has(k)) state.crossCompareSelectedMissingKeys.delete(k);
        else state.crossCompareSelectedMissingKeys.add(k);
        renderModalContent(true);
      } else if (action === 'cross-missing-sel-all') {
        (state.crossCompareResult?.missingInTargets || []).forEach((m) => state.crossCompareSelectedMissingKeys.add(m.key));
        renderModalContent(true);
      } else if (action === 'cross-missing-sel-none') {
        state.crossCompareSelectedMissingKeys.clear();
        renderModalContent(true);
      } else if (action === 'cross-missing-batch-stitch') {
        batchStitchSelectedMissing();
      } else if (action === 'migrate-run') {
        executePresetUpgradeMigration();
      } else if (action === 'migrate-undo') {
        undoLastPresetMigration();
      } else if (action === 'migrate-toggle-missing') {
        state.migrateMissingCollapsed = !state.migrateMissingCollapsed;
        renderModalContent(true);
      } else if (action === 'cross-unify-state') {
        unifyComparedPairState(target.dataset.pa, target.dataset.ia, target.dataset.pb, target.dataset.ib, target.dataset.mode);
      } else if (action === 'cross-sync-meta') {
        syncComparedPromptMeta(target.dataset.pa, target.dataset.ia, target.dataset.pb, target.dataset.ib);
      } else if (action === 'cross-batch-preview') {
        runCrossBatchPreview();
      } else if (action === 'cross-batch-toggle-preset') {
        const p = target.dataset.preset;
        if (state.crossBatchSelectedPresets.has(p)) state.crossBatchSelectedPresets.delete(p);
        else state.crossBatchSelectedPresets.add(p);
        renderModalContent(true);
      } else if (action === 'cross-batch-run') {
        executeCrossBatchReplace();
      } else if (action === 'cross-open-merge') {
        const k = target.dataset.key;
        if (state.crossMergeKey === k) {
          state.crossMergeKey = null;
        } else {
          const item = state.crossCompareResult?.diffs?.find((d) => d.key === k);
          state.crossMergeKey = k;
          state.crossMergeDraft = item ? item.refEntry.content || '' : '';
          state.crossExpandedDiffKeys.add(k);
        }
        renderModalContent(true);
      } else if (action === 'cross-merge-load') {
        const item = state.crossCompareResult?.diffs?.find((d) => d.key === target.dataset.key);
        if (item) {
          const s = target.dataset.src;
          if (s === 'ref') state.crossMergeDraft = item.refEntry.content || '';
          else if (s === 'target') state.crossMergeDraft = item.targetEntry.content || '';
          else if (s === 'concat') {
            state.crossMergeDraft = `${item.refEntry.content || ''}\n\n---\n\n${item.targetEntry.content || ''}`;
          }
          renderModalContent(true);
        }
      } else if (action === 'cross-merge-save') {
        saveCrossMerge(target.dataset.key, target.dataset.target);
      } else if (action === 'cross-batch-expand-preset') {
        const p = target.dataset.preset;
        if (state.crossBatchExpandedPresets.has(p)) state.crossBatchExpandedPresets.delete(p);
        else state.crossBatchExpandedPresets.add(p);
        renderModalContent(true);
      } else if (action === 'cross-batch-edit-entry') {
        const p = target.dataset.preset;
        const id = target.dataset.id;
        if (state.crossBatchEditTarget && state.crossBatchEditTarget.preset === p && state.crossBatchEditTarget.id === id) {
          state.crossBatchEditTarget = null;
          renderModalContent(true);
        } else {
          openCrossBatchInlineEdit(p, id);
        }
      } else if (action === 'cross-batch-edit-cancel') {
        state.crossBatchEditTarget = null;
        renderModalContent(true);
      } else if (action === 'cross-batch-edit-save') {
        saveCrossBatchInlineEdit();
      } else if (action === 'toggle-preset-export') {
        state.showPresetExportBar = !state.showPresetExportBar;
        renderModalContent(true);
      } else if (action === 'preset-export-copy') {
        exportReadableText(state.currentPreset || '预设', state.prompts, false);
      } else if (action === 'preset-export-txt') {
        exportReadableText(state.currentPreset || '预设', state.prompts, true);
      } else if (action === 'folder-export-text') {
        const pData = getPresetStoreData(state.currentPreset);
        const f = pData.folders.find((x) => x.id === target.dataset.id);
        if (f) {
          const members = state.prompts.filter((p) => (f.ids || []).includes(getPromptId(p)));
          exportReadableText(`${state.currentPreset} - ${f.name}`, members, false);
        }
      } else if (action === 'toggle-sub-preview') {
        const sid = target.dataset.id;
        if (state.expandedSubIds.has(sid)) state.expandedSubIds.delete(sid);
        else state.expandedSubIds.add(sid);
        renderModalContent(true);
      } else if (action === 'set-sub-unknown-rule' || action === 'toggle-sub-unknown-rule') {
        const nextVal =
          action === 'set-sub-unknown-rule' && ['off', 'on', 'keep'].includes(target.dataset.val)
            ? target.dataset.val
            : state.store.subPresetUnknownRule === 'off'
            ? 'on'
            : state.store.subPresetUnknownRule === 'on'
            ? 'keep'
            : 'off';
        state.store.subPresetUnknownRule = nextVal;
        saveStore();
        const msgMap = {
          off: '新条目默认：关（切子方案时未记录的新条目自动关闭，🔒 锁定条目不受影响）',
          on: '新条目默认：开（切子方案时未记录的新条目自动开启，🔒 锁定条目不受影响）',
          keep: '新条目默认：不管（切子方案时未记录的新条目保持原开关态）',
        };
        notify(msgMap[nextVal], 'info');
        renderModalContent(true);
      } else if (action === 'toggle-sub-eye') {
        e.stopPropagation();
        const sid = target.dataset.id;
        if ((state.store.presetMaskMode || 'none') !== 'none') {
          if (state.revealedSubIds.has(sid)) state.revealedSubIds.delete(sid);
          else state.revealedSubIds.add(sid);
        } else {
          const pData = getPresetStoreData(state.currentPreset);
          const sub = (pData.subPresets || []).find((s) => s.id === sid);
          if (sub) {
            sub.masked = !sub.masked;
            saveStore();
          }
        }
        renderModalContent(true);
      } else if (action === 'bind-cur-chat') {
        bindCurrentStateToScope('chat');
      } else if (action === 'bind-cur-char') {
        bindCurrentStateToScope('char');
      } else if (action === 'bind-sub-chat') {
        bindCurrentStateToScope('chat', target.dataset.id);
      } else if (action === 'bind-sub-char') {
        bindCurrentStateToScope('char', target.dataset.id);
      } else if (action === 'restore-chat-bind') {
        restoreScopeBinding('chat');
      } else if (action === 'restore-char-bind') {
        restoreScopeBinding('char');
      } else if (action === 'unbind-chat') {
        unbindScope('chat');
      } else if (action === 'unbind-char') {
        unbindScope('char');
      } else if (action === 'rename-chat-bind') {
        renameScopeBinding('chat');
      } else if (action === 'rename-char-bind') {
        renameScopeBinding('char');
      } else if (action === 'view-chat-bind') {
        openScopeBindingViewModal('chat');
      } else if (action === 'view-char-bind') {
        openScopeBindingViewModal('char');
      } else if (action === 'toggle-last-chat-entries') {
        state.showLastChatEntries = !state.showLastChatEntries;
        renderModalContent(true);
      } else if (action === 'restore-last-chat') {
        e.stopPropagation();
        const snap = getPresetStoreData(state.currentPreset).lastChatSnapshot;
        if (snap && Array.isArray(snap.enabledIds)) {
          applyEnabledIdsSnapshot(snap.enabledIds, '上次聊天使用的条目');
        }
      } else if (action === 'toggle-preset-audit') {
        state.showPresetAuditBar = !state.showPresetAuditBar;
        renderModalContent(true);
      } else if (action === 'batch-move-folder') {
        batchMoveSelectedToFolder(state.batchMoveFolderId);
      } else if (action === 'toggle-batch-new-folder') {
        state.batchNewFolderOpen = !state.batchNewFolderOpen;
        renderModalContent(true);
      } else if (action === 'toggle-batch-new-folder-exc') {
        state.batchNewFolderExclusive = !state.batchNewFolderExclusive;
        renderModalContent(true);
      } else if (action === 'confirm-batch-new-folder') {
        batchQuickCreateFolder();
      } else if (action === 'cross-run-find') {
        runCrossFindPrompts();
      } else if (action === 'cross-find-toggle') {
        toggleCrossFoundPrompt(target.dataset.preset, target.dataset.id);
      } else if (action === 'cross-find-jump') {
        jumpToCrossFoundPrompt(target.dataset.preset, target.dataset.id);
      } else if (action === 'float-icon') {
        state.store.floatingIcon = target.dataset.icon || '🧵';
        saveStore();
        updateFloatingButton();
        renderModalContent(true);
      } else if (action === 'prompt-filter') {
        state.promptFilter = target.dataset.val;
        renderModalContent(false);
      } else if (action === 'toggle-prompt') {
        togglePromptEnabled(target.dataset.id);
      } else if (action === 'cycle-role') {
        cyclePromptRole(target.dataset.id);
      } else if (action === 'set-prompt-color') {
        const pid = target.dataset.id;
        const cid = target.dataset.color || '';
        const pData = getPresetStoreData(state.currentPreset);
        if (!pData.colorTags || typeof pData.colorTags !== 'object') pData.colorTags = {};
        if (pData.colorTags[pid] === cid) delete pData.colorTags[pid];
        else pData.colorTags[pid] = cid;
        saveStore();
        renderModalContent(true);
      } else if (action === 'batch-set-color') {
        const cid = target.dataset.color || '';
        const ids = Array.from(state.batchSelectedIds || []);
        if (state.currentPreset && ids.length > 0) {
          const pData = getPresetStoreData(state.currentPreset);
          if (!pData.colorTags || typeof pData.colorTags !== 'object') pData.colorTags = {};
          ids.forEach((pid) => {
            if (!cid) delete pData.colorTags[pid];
            else pData.colorTags[pid] = cid;
          });
          saveStore();
          const tagObj = PROMPT_COLOR_TAGS.find((c) => c.id === cid);
          notify(
            cid && tagObj
              ? `已为 ${ids.length} 条目批量标色：${tagObj.dot} ${tagObj.label}`
              : `已清除 ${ids.length} 条目的色标`,
            'success'
          );
          renderModalContent(true);
        }
      } else if (action === 'color-filter-toggle-all') {
        const turnOn = target.dataset.on === '1';
        const cid = state.promptColorFilter || '';
        if (state.currentPreset && cid) {
          const pData = getPresetStoreData(state.currentPreset);
          const lockedSet = new Set(pData.lockedIds || []);
          const colorMap = pData.colorTags || {};
          let changed = 0;
          PR.updatePrompts(state.currentPreset, (list) =>
            list.map((p) => {
              const pid = getPromptId(p);
              if (colorMap[pid] !== cid) return p;
              if (isProtectedPrompt(p) || lockedSet.has(pid)) return p;
              if (Boolean(p.enabled) !== turnOn) {
                changed++;
                return { ...p, enabled: turnOn };
              }
              return p;
            })
          )
            .then(async () => {
              const tagObj = PROMPT_COLOR_TAGS.find((c) => c.id === cid);
              notify(
                `已${turnOn ? '开启' : '关闭'}「${tagObj ? tagObj.dot + tagObj.label : cid}」下 ${changed} 条（已跳过系统/锁定条目）`,
                'success'
              );
              await refreshCurrentPreset(true);
            })
            .catch((err) => notify(`操作失败：${err.message}`, 'error'));
        }
      } else if (action === 'prompt-color-filter') {
        state.promptColorFilter = target.dataset.val || '';
        state.ungroupedRenderLimit = 80;
        renderModalContent(true);
      } else if (action === 'xt-conflict-check') {
        state.presetTab = 'ai';
        state.aiSubMode = 'chat';
        state.xtCtxMode = 'enabled';
        state.xtUseAllEnabled = true;
        state.xtInput = '请帮我快速排查当前预设所有【已开启】条目是否存在以下 3 类冲突：\n1. 人设/文风左右互搏；\n2. 格式/回复末尾代码块抢占冲突；\n3. 重复冗长白烧 Token 的规则。\n请输出精简清单，明确指出冲突的是哪两条、建议怎么改或关掉哪条，并给出可直接写入的精简补丁卡。';
        renderModalContent(false);
        setTimeout(() => { try { sendXiantuanMessage(); } catch { /* ignore */ } }, 60);
      } else if (action === 'suite-bundle-export') {
        exportSuiteBundleV2();
      } else if (action === 'suite-bundle-import') {
        triggerSuiteBundleImportPicker();
      } else if (action === 'batch-replace-selected') {
        const picked = Array.from(state.batchSelectedIds);
        if (picked.length === 0) { notify('请先勾选要替换的条目', 'warning'); return; }
        const findStr = WIN.prompt(`在已勾选的 ${picked.length} 条中查找（例如 {{char}}）：`, '{{char}}');
        if (!findStr) return;
        const repStr = WIN.prompt(`将「${findStr}」替换为（留空表示删除）：`, 'char');
        if (repStr === null) return;
        const pickedSet = new Set(picked);
        const escaped = findStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const rx = new RegExp(escaped, 'g');
        const undoSnap = [];
        let affected = 0;
        PR.updatePrompts(state.currentPreset, (list) =>
          list.map((p) => {
            const id = getPromptId(p);
            if (!pickedSet.has(id)) return p;
            const c = p.content || '';
            if (!rx.test(c)) return p;
            rx.lastIndex = 0;
            undoSnap.push({ id, content: c });
            affected++;
            return { ...p, content: c.replace(rx, () => repStr) };
          })
        )
          .then(async () => {
            if (undoSnap.length > 0) state.batchReplaceUndo = { preset: state.currentPreset, items: undoSnap, find: findStr, replace: repStr };
            notify(`已在所选条目中替换 ${affected} 条`, 'success');
            await refreshCurrentPreset(true);
          })
          .catch((err) => notify(`替换所选失败：${err?.message || err}`, 'error'));
      } else if (action === 'toggle-prompt-tools') {
        state.promptToolbarToolsOpen = !state.promptToolbarToolsOpen;
        renderModalContent(true);
      } else if (action === 'toggle-prompt-row-actions') {
        const pid = target.dataset.id;
        state.expandedPromptActionId = state.expandedPromptActionId === pid ? '' : pid;
        renderModalContent(true);
      } else if (action === 'load-more-prompts') {
        state.ungroupedRenderLimit += 80;
        renderModalContent(true);
      } else if (action === 'open-rotation-mgr') {
        openRotationPoolModal();
      } else if (action === 'cycle-active-rotation-pool') {
        const pools = getRotationPools();
        if (pools.length > 1) {
          const idx = pools.findIndex((pl) => pl.id === state.activeRotationPoolId);
          state.activeRotationPoolId = pools[(idx + 1) % pools.length].id;
          renderModalContent(true);
        }
      } else if (action === 'rotation-pick-count') {
        const pool = getActiveRotationPool();
        if (pool) {
          pool.pickCount = Number(target.dataset.val) || 1;
          saveStore();
          renderModalContent(true);
        }
      } else if (action === 'rotation-toggle-pin') {
        const pool = getActiveRotationPool();
        const pid = target.dataset.id;
        if (pool && pid) {
          normalizeRotationPool(pool);
          const idx = pool.pinnedIds.indexOf(pid);
          if (idx >= 0) pool.pinnedIds.splice(idx, 1);
          else pool.pinnedIds.push(pid);
          saveStore();
          renderModalContent(true);
        }
      } else if (action === 'rotation-next') {
        const pool = getActiveRotationPool();
        if (pool) spinRotationPool(pool, 'next');
      } else if (action === 'rotation-random') {
        const pool = getActiveRotationPool();
        if (pool) spinRotationPool(pool, 'random');
      } else if (action === 'rotation-spin-all') {
        spinAllRotationPools();
      } else if (action === 'rotation-off') {
        const pool = getActiveRotationPool();
        if (pool) turnOffRotationPool(pool);
      } else if (action === 'quick-replace-fill') {
        const kind = target.dataset.kind;
        const f = target.dataset.find || '';
        const r = target.dataset.rep || '';
        const isMacroFind = f.includes('{{');
        if (kind === 'single') {
          state.singleFindText = f;
          state.singleReplaceText = r;
          if (!isMacroFind) {
            state.singleSkipMacros = true;
            state.singleWholeWord = true;
          }
        } else {
          state.batchFind = f;
          state.batchReplace = r;
          if (!isMacroFind) {
            state.batchSkipMacros = true;
            state.batchWholeWord = true;
          }
          state.batchPreview = null;
        }
        renderModalContent(true);
      } else if (action === 'toggle-single-focus') {
        state.singleFocusMode = !state.singleFocusMode;
        renderModalContent(true);
      } else if (action === 'batch-toggle-id') {
        const id = target.dataset.id;
        if (!(state.batchReplaceSelectedIds instanceof Set)) state.batchReplaceSelectedIds = new Set();
        if (state.batchReplaceSelectedIds.has(id)) state.batchReplaceSelectedIds.delete(id);
        else state.batchReplaceSelectedIds.add(id);
        renderModalContent(true);
      } else if (action === 'batch-sel-all') {
        if (state.batchPreview) {
          state.batchReplaceSelectedIds = new Set(state.batchPreview.entries.map((x) => x.id));
          renderModalContent(true);
        }
      } else if (action === 'batch-sel-none') {
        state.batchReplaceSelectedIds = new Set();
        renderModalContent(true);
      } else if (action === 'batch-undo') {
        const snap = state.batchReplaceUndo;
        if (snap && snap.preset === state.currentPreset) {
          const map = new Map(snap.items.map((x) => [x.id, x.content]));
          PR.updatePrompts(state.currentPreset, (list) =>
            list.map((p) => {
              const id = getPromptId(p);
              return map.has(id) ? { ...p, content: map.get(id) } : p;
            })
          )
            .then(async () => {
              state.batchReplaceUndo = null;
              notify(`已撤回 ${snap.items.length} 条批量替换`, 'success');
              await refreshCurrentPreset(true);
            })
            .catch((err) => notify(`撤回失败：${err?.message || err}`, 'error'));
        }
      } else if (action === 'toggle-prompt-settings') {
        const id = target.dataset.id;
        if (state.expandedSettingsIds.has(id)) state.expandedSettingsIds.delete(id);
        else state.expandedSettingsIds.add(id);
        renderModalContent(true);
      } else if (action === 'toggle-copy-panel') {
        const id = target.dataset.id;
        if (state.copyPanelId === id) {
          state.copyPanelId = null;
        } else {
          state.copyPanelId = id;
          state.copyTargetSearch = '';
          state.copyTargetPresets.clear();
          refreshPresetsLite();
        }
        renderModalContent(true);
      } else if (action === 'close-copy-panel') {
        state.copyPanelId = null;
        renderModalContent(true);
      } else if (action === 'dup-below') {
        duplicatePromptBelow(target.dataset.id);
      } else if (action === 'toggle-copy-target') {
        const pName = target.dataset.preset;
        if (state.copyTargetPresets.has(pName)) state.copyTargetPresets.delete(pName);
        else {
          state.copyTargetPresets.add(pName);
          loadBaiBaiGroupsForPreset(pName, false).then(() => renderModalContent(true));
        }
        renderModalContent(true);
      } else if (action === 'confirm-copy-presets') {
        copyPromptToTargetPresets(target.dataset.id);
      } else if (action === 'toggle-lock') {
        togglePromptLock(target.dataset.id);
      } else if (action === 'move-prompt-top') {
        movePromptToEdge(target.dataset.id, 'top');
      } else if (action === 'move-prompt-bottom') {
        movePromptToEdge(target.dataset.id, 'bottom');
      } else if (action === 'move-prompt-up') {
        movePrompt(target.dataset.id, -1);
      } else if (action === 'move-prompt-down') {
        movePrompt(target.dataset.id, 1);
      } else if (action === 'toggle-prompt-preview') {
        const id = target.dataset.id;
        if (state.expandedPreviewIds.has(id)) state.expandedPreviewIds.delete(id);
        else state.expandedPreviewIds.add(id);
        renderModalContent(true);
      } else if (action === 'inline-preview-save') {
        saveInlinePreviewPrompt(target.dataset.id);
      } else if (action === 'toggle-single-find') {
        state.singleFindOpen = !state.singleFindOpen;
        renderModalContent(true);
      } else if (action === 'single-replace-run') {
        runSinglePromptReplace();
      } else if (action === 'jump-edit') {
        if (state.view === 'preset' && state.presetTab === 'prompts') {
          state.promptsScrollTop = root.querySelector('#nnpr-body')?.scrollTop || 0;
        }
        const id = target.dataset.id;
        const found = state.prompts.find((item) => getPromptId(item) === id);
        if (found) {
          state.selectedPromptId = id;
          const dKey = `${state.currentPreset}:${id}`;
          const inlineDraft = dKey in state.inlinePreviewDrafts ? state.inlinePreviewDrafts[dKey] : null;
          const savedDraft = state.unsavedDrafts[dKey];
          state.singleDraftName = savedDraft ? savedDraft.name : found.name || '';
          state.singleDraftContent =
            inlineDraft !== null ? inlineDraft : savedDraft ? savedDraft.content : found.content || '';
          state.presetTab = 'replace';
          state.replaceSubTab = 'single';
          renderModalContent(false);
        }
      } else if (action === 'sub-snapshot') createSnapshotSubPreset();
      else if (action === 'sub-new') startNewEmptySubPreset();
      else if (action === 'sub-cancel') {
        state.editingSubPreset = null;
        renderModalContent(true);
      } else if (action === 'sub-save') saveEditingSubPreset();
      else if (action === 'sub-all') {
        if (!state.editingSubPreset) return;
        const val = target.dataset.val;
        state.prompts.forEach((item) => {
          state.editingSubPreset.rules[getPromptId(item)] = val;
        });
        renderModalContent(true);
      } else if (action === 'set-rule') {
        if (state.editingSubPreset) {
          state.editingSubPreset.rules[target.dataset.id] = target.dataset.rule;
          renderModalContent(true);
        }
      } else if (action === 'apply-sub') applySubPreset(target.dataset.id);
      else if (action === 'overwrite-sub') overwriteSubPresetWithCurrent(target.dataset.id);
      else if (action === 'undo-sub') undoLastSubPreset();
      else if (action === 'edit-sub') startEditSubPreset(target.dataset.id);
      else if (action === 'move-sub-up') moveSubPreset(target.dataset.id, -1);
      else if (action === 'move-sub-down') moveSubPreset(target.dataset.id, 1);
      else if (action === 'del-sub') deleteSubPreset(target.dataset.id);
      else if (action === 'replace-sub') {
        state.replaceSubTab = target.dataset.val;
        renderModalContent(false);
      } else if (action === 'insert-snippet') insertSnippet(target.dataset.snippet, target.dataset.target);
      else if (action === 'insert-shared-snippet') insertCustomSnippetById(target.dataset.sid, target.dataset.target);
      else if (action === 'manage-shared-snippets') openSharedSnippetsManagerModal();
      else if (action === 'single-copy-text') {
        if (!state.singleDraftContent) {
          notify('当前正文为空', 'warning');
        } else {
          copyTextToClipboard(state.singleDraftContent).then((ok) => {
            notify(ok ? '已复制当前正文到剪贴板' : '复制失败，请检查剪贴板权限', ok ? 'success' : 'error');
          });
        }
      } else if (action === 'single-clear') {
        if (!state.singleDraftContent) return;
        if (WIN.confirm('确定要清空当前条目的全部正文内容吗？（需点击保存覆盖后才会写入预设）')) {
          state.singleDraftContent = '';
          renderModalContent(true);
        }
      } else if (action === 'single-save') saveSinglePrompt();
      else if (action === 'batch-preview') computeBatchMatches();
      else if (action === 'batch-run') executeBatchReplace();
      else if (action === 'set-theme') {
        state.store.theme = target.dataset.val;
        saveStore();
        pushAppearanceToShared(true);
        renderModalContent(true);
      } else if (action === 'toggle-expand') {
        state.modalExpanded = !state.modalExpanded;
        renderModalContent(true);
      } else if (action === 'toggle-suite-sync') {
        const key = target.dataset.key;
        if (['syncSharedApis', 'syncSharedAppearance', 'syncSharedBanned', 'syncFabAutoStagger'].includes(key)) {
          state.store[key] = !state.store[key];
          saveStore();
          if (state.store[key]) {
            if (key === 'syncSharedApis') pullApisFromShared(true);
            else if (key === 'syncSharedAppearance') {
              pullAppearanceFromShared(true);
              applyGlassCustomStyle(root);
            } else if (key === 'syncSharedBanned') pullBannedFromShared();
            else if (key === 'syncFabAutoStagger') updateFloatingButton();
          } else if (key === 'syncFabAutoStagger') {
            unregisterFabSlot();
            updateFloatingButton();
          }
          notify(state.store[key] ? '已开启该项全家桶共享同步' : '已关闭该项共享同步（仅本插件生效）', 'info');
          renderModalContent(true);
        }
      } else if (action === 'suite-pull-now') {
        syncAllFromSharedHub(true);
        applyGlassCustomStyle(root);
        updateFloatingButton();
        notify('已从宁宁全家桶共享中枢完成一次全量同步', 'success');
        renderModalContent(true);
      } else if (action === 'toggle-suite-menu') {
        state.suiteMenuOpen = !state.suiteMenuOpen;
        renderModalContent(true);
      } else if (action === 'suite-jump') {
        openSuitePlugin(target.dataset.target || '');
      } else if (action === 'xt-toggle-tools-drawer') {
        state.xtToolsDrawerOpen = !state.xtToolsDrawerOpen;
        renderModalContent(true);
      } else if (action === 'xt-toggle-topbar') {
        state.xtTopbarCollapsed = !state.xtTopbarCollapsed;
        renderModalContent(true);
      } else if (action === 'prompt-bagu-scan') {
        const pid = target.dataset.id || '';
        const p = state.prompts.find((x) => getPromptId(x) === pid);
        if (p) {
          const dKey = `${state.currentPreset}:${pid}`;
          const curText = dKey in state.inlinePreviewDrafts ? state.inlinePreviewDrafts[dKey] : p.content || '';
          openBaguReportModal({ title: p.name || pid, text: curText, promptId: pid });
        }
      } else if (action === 'ai-card-bagu-scan') {
        const idx = Number(target.dataset.idx);
        const card = state.aiCards[idx];
        if (card) {
          openBaguReportModal({ title: card.name || `AI 卡片 #${idx + 1}`, text: card.content || '' });
        }
      } else if (action === 'select-quick-api') {
        const val = target.dataset.val || 'main';
        if (val === 'main') {
          aiApiStore.apiMode = 'main';
        } else if (val.startsWith('custom:')) {
          aiApiStore.apiMode = 'custom';
          aiApiStore.activeCustomApiId = val.slice(7);
        }
        saveAiApiStore();
        renderModalContent(true);
      } else if (action === 'set-ai-target-count') {
        state.aiTargetCount = Number(target.dataset.val) || 0;
        renderModalContent(true);
      } else if (action === 'pick-ai-fetched-model') {
        const m = target.dataset.val || '';
        const inp = root.querySelector('#nnpr-ai-api-model');
        if (inp && m) inp.value = m;
        if (state.aiDraftApi) state.aiDraftApi.model = m;
      } else if (action === 'set-open-default-mode') {
        state.store.openDefaultMode = target.dataset.val || 'home';
        saveStore();
        renderModalContent(true);
      } else if (action === 'set-ufo-fab-style') {
        saveSharedUfoConfig({ fabStyle: target.dataset.val === 'strip' ? 'strip' : 'ufo' });
        syncSharedUfoFab();
        renderModalContent(true);
      } else if (action === 'set-ufo-click-mode') {
        saveSharedUfoConfig({ clickMode: target.dataset.val || 'menu' });
        renderModalContent(true);
      } else if (action === 'set-ufo-quick-target') {
        saveSharedUfoConfig({ quickTarget: target.dataset.val || 'nnwb' });
        renderModalContent(true);
      } else if (action === 'set-preset-mask') {
        const val = target.dataset.val;
        if (['none', 'blur', 'first', 'hidden'].includes(val)) {
          state.store.presetMaskMode = val;
          state.revealedSubIds.clear();
          saveStore();
          renderModalContent(true);
        }
      } else if (action === 'toggle-btn-pos') {
        const key = target.dataset.key;
        state.store.buttons[key] = !state.store.buttons[key];
        if (!state.store.buttons.wand && !state.store.buttons.extension && !state.store.buttons.floating) {
          state.store.buttons.wand = true;
          notify('至少保留一个入口，已保留魔法棒', 'warning');
        }
        saveStore();
        mountEntryButtons();
        renderModalContent(true);
      } else if (action === 'float-corner') {
        const c = target.dataset.corner;
        if (c === 'tl') state.store.floatingPos = { top: 80, left: 16, right: null, bottom: null };
        if (c === 'tr') state.store.floatingPos = { top: 80, left: null, right: 16, bottom: null };
        if (c === 'bl') state.store.floatingPos = { top: null, left: 16, right: null, bottom: 90 };
        if (c === 'br') state.store.floatingPos = { top: null, left: null, right: 16, bottom: 90 };
        saveStore();
        updateFloatingButton();
      } else if (action === 'float-nudge') {
        const dir = target.dataset.dir;
        const step = 24;
        const p = state.store.floatingPos;
        if (dir === 'up') {
          if (p.top != null) p.top = Math.max(8, p.top - step);
          else p.bottom = (p.bottom ?? 90) + step;
        } else if (dir === 'down') {
          if (p.top != null) p.top = p.top + step;
          else p.bottom = Math.max(8, (p.bottom ?? 90) - step);
        } else if (dir === 'left') {
          if (p.left != null) p.left = Math.max(8, p.left - step);
          else p.right = (p.right ?? 16) + step;
        } else if (dir === 'right') {
          if (p.left != null) p.left = p.left + step;
          else p.right = Math.max(8, (p.right ?? 16) - step);
        }
        saveStore();
        updateFloatingButton();
      } else if (action === 'ai-toggle-api-panel') {
        state.aiApiPanelOpen = !state.aiApiPanelOpen;
        renderModalContent(true);
      } else if (action === 'ai-preset-deepseek') {
        const model = target.dataset.model || 'deepseek-chat';
        state.aiEditingApiId = '';
        const nameEl = root.querySelector('#nnpr-ai-api-name');
        const urlEl = root.querySelector('#nnpr-ai-api-url');
        const modelEl = root.querySelector('#nnpr-ai-api-model');
        if (nameEl) nameEl.value = model === 'deepseek-reasoner' ? 'DeepSeek R1 官方' : 'DeepSeek 官方';
        if (urlEl) urlEl.value = 'https://api.deepseek.com/v1';
        if (modelEl) modelEl.value = model;
        state.aiDraftApi = null;
        notify('已一键填入 DeepSeek 官方接口地址，贴入你的 API Key 后点保存即可', 'info');
      } else if (action === 'ai-api-new') {
        state.aiEditingApiId = '';
        state.aiDraftApi = null;
        state.aiFetchedModels = [];
        renderModalContent(true);
      } else if (action === 'ai-api-use') {
        aiApiStore.apiMode = 'custom';
        aiApiStore.activeCustomApiId = target.dataset.id;
        saveAiApiStore();
        notify('已切换为当前副 API', 'success');
        renderModalContent(true);
      } else if (action === 'ai-api-edit') {
        state.aiEditingApiId = target.dataset.id;
        state.aiDraftApi = null;
        state.aiFetchedModels = [];
        renderModalContent(true);
      } else if (action === 'ai-api-del') {
        const id = target.dataset.id;
        aiApiStore.customApis = aiApiStore.customApis.filter((a) => a.id !== id);
        if (!aiApiStore.deletedIds || typeof aiApiStore.deletedIds !== 'object') aiApiStore.deletedIds = {};
        aiApiStore.deletedIds[id] = Date.now();
        if (aiApiStore.activeCustomApiId === id) {
          aiApiStore.activeCustomApiId = aiApiStore.customApis[0]?.id || '';
          if (!aiApiStore.activeCustomApiId) aiApiStore.apiMode = 'main';
        }
        if (state.aiEditingApiId === id) { state.aiEditingApiId = ''; state.aiDraftApi = null; }
        saveAiApiStore();
        renderModalContent(true);
      } else if (action === 'ai-fetch-models') {
        const name = root.querySelector('#nnpr-ai-api-name')?.value || '';
        const url = root.querySelector('#nnpr-ai-api-url')?.value.trim() || '';
        const inputKey = root.querySelector('#nnpr-ai-api-key')?.value.trim() || '';
        const model = root.querySelector('#nnpr-ai-api-model')?.value || '';
        const savedKey = state.aiEditingApiId
          ? aiApiStore.customApis.find((a) => a.id === state.aiEditingApiId)?.apiKey || ''
          : '';
        const key = inputKey || savedKey;
        // 暂存未保存表单草稿，拉取重绘后不清空刚填写的内容
        state.aiDraftApi = { name, baseUrl: url, apiKey: inputKey, model };
        fetchAiCustomModels(url, key)
          .then((models) => {
            state.aiFetchedModels = models;
            notify(`已拉取 ${models.length} 个模型`, 'success');
            renderModalContent(true);
          })
          .catch((err) => notify(err.message || '拉取模型失败', 'error'));
      } else if (action === 'ai-api-save') {
        const name = root.querySelector('#nnpr-ai-api-name')?.value.trim() || '';
        const baseUrl = root.querySelector('#nnpr-ai-api-url')?.value.trim() || '';
        const inputKey = root.querySelector('#nnpr-ai-api-key')?.value.trim() || '';
        const model = root.querySelector('#nnpr-ai-api-model')?.value.trim() || '';
        if (!baseUrl || !model) {
          notify('请填写 Base URL 和模型名', 'warning');
          return;
        }
        if (state.aiEditingApiId) {
          const t = aiApiStore.customApis.find((a) => a.id === state.aiEditingApiId);
          if (t) {
            const oldOrigin = getSafeUrlOrigin(t.baseUrl);
            const newOrigin = getSafeUrlOrigin(baseUrl);
            if (oldOrigin && newOrigin && oldOrigin !== newOrigin && !inputKey) {
              notify('检测到 Base URL 域名已变更，为防止旧 Key 误发到新地址，请填写新接口的 API Key！', 'warning');
              return;
            }
            Object.assign(t, {
              name: name || model,
              baseUrl,
              apiKey: inputKey || t.apiKey || '',
              model,
              updatedAt: Date.now(),
            });
          }
          aiApiStore.activeCustomApiId = state.aiEditingApiId;
        } else {
          const newId = 'api_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
          aiApiStore.customApis.push({
            id: newId,
            name: name || model,
            baseUrl,
            apiKey: inputKey,
            model,
            temperature: '0.7',
            maxTokens: '4096',
            updatedAt: Date.now(),
          });
          aiApiStore.activeCustomApiId = newId;
          state.aiEditingApiId = newId;
        }
        state.aiDraftApi = null;
        aiApiStore.apiMode = 'custom';
        saveAiApiStore();
        notify('副 API 已保存至本地浏览器（默认绝不随备份导出）', 'success');
        renderModalContent(true);
      } else if (action === 'ai-mode') {
        state.aiMode = target.dataset.val;
        renderModalContent(true);
      } else if (action === 'ai-toggle-source') {
        state.aiSourcePickerOpen = !state.aiSourcePickerOpen;
        renderModalContent(true);
      } else if (action === 'ai-toggle-src-id') {
        const id = target.dataset.id;
        const willSelect = !state.aiSelectedIds.has(id);
        if (willSelect) state.aiSelectedIds.add(id);
        else state.aiSelectedIds.delete(id);
        // v2.2.0: 严格就地局部更新，绝不触发整页重绘导致跳回顶部
        target.classList.toggle('selected', willSelect);
        const iconSpan = target.querySelector('span');
        if (iconSpan) iconSpan.textContent = willSelect ? '☑' : '☐';
        const picked = state.prompts.filter((p) => state.aiSelectedIds.has(getPromptId(p)));
        const tok = picked.reduce((sum, p) => sum + estimateTokens(p.content || ''), 0);
        const btn = root.querySelector('#nnpr-ai-src-toggle-btn');
        if (btn) btn.textContent = `📌 勾选当前预设条目（已选 ${picked.length} 条 · ~${tok}t）${state.aiSourcePickerOpen ? '▲' : '▼'}`;
        const acts = root.querySelector('#nnpr-ai-src-actions');
        if (acts) acts.style.display = picked.length > 0 ? 'flex' : 'none';
        updateAiTokenMeterDom(root);
      } else if (action === 'ai-clear-picked') {
        state.aiSelectedIds.clear();
        renderModalContent(true);
      } else if (action === 'ai-copy-picked-txt') {
        const picked = state.prompts.filter((p) => state.aiSelectedIds.has(getPromptId(p)));
        copyTextToClipboard(formatPromptsToTxt(picked)).then((ok) =>
          notify(ok ? `已复制 ${picked.length} 条为 TXT` : '复制失败', ok ? 'success' : 'error')
        );
      } else if (action === 'ai-export-picked-txt') {
        const prev = state.batchSelectedIds;
        state.batchSelectedIds = new Set(state.aiSelectedIds);
        exportSelectedPromptsAsTxt();
        state.batchSelectedIds = prev;
      } else if (action === 'ai-submode') {
        state.aiSubMode = target.dataset.val === 'form' ? 'form' : 'chat';
        renderModalContent(false);
        if (state.aiSubMode === 'chat') scrollXiantuanBottom();
      } else if (action === 'xt-select-prompt') {
        state.xtPromptId = target.dataset.val || 'locator';
        renderModalContent(true);
      } else if (action === 'xt-ctx-mode') {
        const m = target.dataset.val || 'map';
        state.xtCtxMode = m;
        if (m === 'enabled') state.xtUseAllEnabled = true;
        else state.xtUseAllEnabled = false;
        if (m === 'all') notify('提示：全部条目模式消耗 Token 较多，请留意顶部 Token 提醒', 'warning');
        renderModalContent(true);
      } else if (action === 'xt-auto-pick-cot') {
        let count = 0;
        state.prompts.forEach((p) => {
          if (!isPlaceholderPrompt(p) && isCotPromptEntry(p)) {
            state.xtAttachIds.add(getPromptId(p));
            count++;
          }
        });
        state.xtCtxMode = 'manual';
        state.xtUseAllEnabled = false;
        notify(count > 0 ? `已自动勾中 ${count} 条思维链（CoT）条目` : '未检测到含 CoT / 思维链特征的条目', count > 0 ? 'success' : 'warning');
        renderModalContent(true);
      } else if (action === 'xt-open-big-input') {
        const big = DOC.createElement('div');
        big.className = 'nnpr-submodal-mask';
        big.style.zIndex = '2147483001';
        big.innerHTML = `<div class="nnpr-subdialog" style="width:100%;max-width:520px;max-height:84dvh;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;">
          <strong>⛶ 大窗编辑（给线团的长需求）</strong>
          <textarea id="nnpr-xt-big-ta" class="nnpr-textarea" style="min-height:46vh;line-height:1.55;font-size:14px;">${escapeHtml(state.xtInput || '')}</textarea>
          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="button" class="nnpr-btn nnpr-btn-sm" data-big="cancel">取消</button>
            <button type="button" class="nnpr-btn nnpr-btn-sm nnpr-btn-primary" data-big="ok">放回输入框</button>
          </div>
        </div>`;
        big.addEventListener('click', (ev) => {
          const b = ev.target.closest('[data-big]');
          if (!b && ev.target !== big) return;
          if (b?.dataset.big === 'ok') {
            state.xtInput = big.querySelector('#nnpr-xt-big-ta')?.value || '';
            renderModalContent(true);
          }
          big.remove();
        });
        (DOC.getElementById(ROOT_ID) || DOC.body).appendChild(big);
      } else if (action === 'xt-send') {
        sendXiantuanMessage();
      } else if (action === 'xt-stop') {
        stopAiGeneration();
        state.xtIsStreaming = false;
        renderModalContent(true);
      } else if (action === 'xt-open-attach') {
        openXiantuanAttachDrawer();
      } else if (action === 'xt-toggle-banned') {
        state.store.aiAttachSharedBanned = !state.store.aiAttachSharedBanned;
        saveStore();
        renderModalContent(true);
      } else if (action === 'xt-toggle-api') {
        state.xtApiQuickOpen = !state.xtApiQuickOpen;
        renderModalContent(true);
      } else if (action === 'xt-goto-api-cfg') {
        state.xtApiQuickOpen = false;
        state.aiSubMode = 'form';
        state.aiApiPanelOpen = true;
        renderModalContent(false);
      } else if (action === 'xt-toggle-summary') {
        state.xtSummaryOpen = !state.xtSummaryOpen;
        renderModalContent(true);
      } else if (action === 'xt-clear-summary') {
        const sess = getActiveXiantuanSession();
        sess.summary = '';
        state.xtSummaryOpen = false;
        saveXiantuanStore();
        notify('已清空本会话历史备忘', 'info');
        renderModalContent(true);
      } else if (action === 'xt-compress') {
        compressXiantuanHistory();
      } else if (action === 'xt-sess-new') {
        const s = createXiantuanSession('', state.currentPreset || '');
        xtStore.sessions.unshift(s);
        xtStore.activeId = s.id;
        saveXiantuanStore();
        renderModalContent(false);
      } else if (action === 'xt-sess-rename') {
        const sess = getActiveXiantuanSession();
        const nextTitle = WIN.prompt('给当前线团对话起个名字：', sess.title || '');
        if (nextTitle && nextTitle.trim()) {
          sess.title = nextTitle.trim().slice(0, 60);
          saveXiantuanStore();
          renderModalContent(true);
        }
      } else if (action === 'xt-sess-del') {
        const sess = getActiveXiantuanSession();
        if (!WIN.confirm(`确定删除对话「${sess.title}」吗？`)) return;
        xtStore.sessions = xtStore.sessions.filter((s) => s.id !== sess.id);
        if (!xtStore.sessions.length) {
          const s0 = createXiantuanSession('', state.currentPreset || '');
          xtStore.sessions = [s0];
        }
        xtStore.activeId = xtStore.sessions[0].id;
        saveXiantuanStore();
        renderModalContent(false);
      } else if (action === 'xt-quick') {
        const kind = target.dataset.kind;
        const map = {
          split_cat: '请把下面这段素材自动拆分成多张标准补丁卡（===PROMPT_START=== ... ===PROMPT_END===）：\n1. 为每张卡起清晰简短的 NAME、设定合适的 ROLE / POSITION / DEPTH / ORDER；\n2. 结合当前预设的目录地图与已有柏宝箱分组清单，在每张卡头填好 GROUP: <推荐柏宝箱分组名>（优先匹配已有分组名，确实没有合适分组再建议新分组名）；\n3. 如果某段内容更适合合并进现有思维链（CoT）条目，请在说明里标注出来。\n\n【待拆分的原始素材】\n',
          crash: '刚才酒馆里 AI 的翻车回复如下，请帮我诊断是当前带入预设里哪几条规则打架或漏了约束，并给出一键可写回的修改补丁：\n\n',
          conflict: '请帮我排查当前带入的预设条目里，有没有互相冲突、重复占 Token 或容易让 AI 犯晕的指令，并给出精简建议。',
          bagu: '请帮我检查带入的条目正文或风格约束，去掉 AI 味套话与高频水词，输出更利落自然的版本。',
          slim: '请在不丢核心规则的前提下，帮我把带入的预设条目做一轮瘦身压缩，尽量省 Token，并给出精简后的补丁卡片。',
          add: '我想给当前预设新增一条约束规则，风格贴合带入的现有条目。具体需求是：',
        };
        const presetText = map[kind] || '';
        if (kind === 'split_cat' || kind === 'crash' || kind === 'add') {
          state.xtInput = presetText;
          renderModalContent(true);
          const ta = root.querySelector('#nnpr-xt-input');
          if (ta) {
            ta.focus();
            ta.setSelectionRange(ta.value.length, ta.value.length);
          }
        } else {
          sendXiantuanMessage(presetText);
        }
      } else if (action === 'xt-msg-pin') {
        const sess = getActiveXiantuanSession();
        const msg = sess.messages.find((m) => m.id === target.dataset.mid);
        if (msg) {
          msg.pinned = !msg.pinned;
          saveXiantuanStore();
          notify(msg.pinned ? '已钉住该条消息（滑动窗口永不遗忘）' : '已取消钉住', 'info');
          renderModalContent(true);
        }
      } else if (action === 'xt-msg-copy') {
        const sess = getActiveXiantuanSession();
        const msg = sess.messages.find((m) => m.id === target.dataset.mid);
        if (msg) {
          copyTextToClipboard(msg.content).then((ok) =>
            notify(ok ? '已复制气泡内容' : '复制失败', ok ? 'success' : 'error')
          );
        }
      } else if (action === 'xt-msg-bagu') {
        const sess = getActiveXiantuanSession();
        const msg = sess.messages.find((m) => m.id === target.dataset.mid);
        if (msg) openBaguReportModal({ title: '线团回复气泡', text: msg.content });
      } else if (action === 'xt-msg-del') {
        const sess = getActiveXiantuanSession();
        sess.messages = sess.messages.filter((m) => m.id !== target.dataset.mid);
        saveXiantuanStore();
        renderModalContent(true);
      } else if (action === 'xt-msg-retry') {
        if (state.xtIsStreaming) return;
        const sess = getActiveXiantuanSession();
        const idx = sess.messages.findIndex((m) => m.id === target.dataset.mid);
        if (idx >= 0) {
          const targetMsg = sess.messages[idx];
          if (targetMsg.role === 'assistant') {
            sess.messages = sess.messages.slice(0, idx);
          } else {
            sess.messages = sess.messages.slice(0, idx + 1);
          }
          saveXiantuanStore();
          runXiantuanAssistantReply(sess);
        }
      } else if (action === 'xt-patch-write-all') {
        const sess = getActiveXiantuanSession();
        const msg = sess.messages.find((m) => m.id === target.dataset.mid);
        const parts = msg ? splitXiantuanMessageParts(msg.content) : [];
        const cards = parts.filter((pt) => pt.type === 'card').map((pt) => pt.card);
        if (cards.length > 0) openXiantuanBatchWriteModal(cards);
      } else if (action === 'xt-patch-diff' || action === 'xt-patch-bagu' || action === 'xt-patch-write') {
        const sess = getActiveXiantuanSession();
        const msg = sess.messages.find((m) => m.id === target.dataset.mid);
        const cidx = Number(target.dataset.cidx);
        const parts = msg ? splitXiantuanMessageParts(msg.content) : [];
        const found = parts.find((pt) => pt.type === 'card' && pt.cardIdx === cidx);
        const card = found?.card;
        if (!card) return;
        if (action === 'xt-patch-bagu') {
          openBaguReportModal({ title: card.name || '线团补丁', text: card.content || '' });
        } else if (action === 'xt-patch-write') {
          openXiantuanWritePatchModal(card);
        } else if (action === 'xt-patch-diff') {
          const baseName = String(card.name || '').trim().toLowerCase();
          const orig = state.prompts.find((p) => String(p.name || '').trim().toLowerCase() === baseName);
          if (!orig) notify('当前预设未找到同名原条目，将与空白对照显示全部新增', 'info');
          openDiffSubdialog(
            `线团补丁 · ${card.name || '未命名'}`,
            orig ? orig.content || '' : '',
            card.content || '',
            orig ? `原条目（${orig.name}）` : '空白（新建条目）',
            `线团补丁（${card.name || '新版'}）`
          );
        }
      } else if (action === 'ai-run') {
        runPresetAiStudio();
      } else if (action === 'ai-stop') {
        stopAiGeneration();
        state.aiIsGenerating = false;
        renderModalContent(true);
      } else if (action === 'ai-cards-toggle-all') {
        const allSel = state.aiCards.every((c) => c.selected);
        state.aiCards.forEach((c) => {
          c.selected = !allSel;
        });
        renderModalContent(true);
      } else if (action === 'ai-cards-copy-txt') {
        const chosen = state.aiCards.filter((c) => c.selected);
        const txt = chosen.map((c, i) => `=== [${i + 1}] ${c.name} (${c.role}) ===\n${c.content}`).join('\n\n');
        copyTextToClipboard(txt).then((ok) => notify(ok ? '已复制勾选卡片 TXT' : '复制失败', ok ? 'success' : 'error'));
      } else if (action === 'ai-write-selected') {
        writeAiCardsToPreset(-1);
      } else if (action === 'ai-write-one') {
        writeAiCardsToPreset(Number(target.dataset.idx));
      } else if (action === 'ai-toggle-history') {
        state.aiHistoryPanelOpen = !state.aiHistoryPanelOpen;
        renderModalContent(true);
      } else if (action === 'ai-history-toggle-detail') {
        const hid = target.dataset.id || '';
        state.aiHistoryExpandedId = state.aiHistoryExpandedId === hid ? '' : hid;
        renderModalContent(true);
      } else if (action === 'ai-history-rollback') {
        restoreAiHistoryRecord(target.dataset.id || '', 'rollback');
      } else if (action === 'ai-history-reapply') {
        restoreAiHistoryRecord(target.dataset.id || '', 'reapply');
      } else if (action === 'ai-history-del') {
        const hid = target.dataset.id || '';
        saveAiHistoryStore(aiHistoryStore.filter((r) => r.id !== hid));
        renderModalContent(true);
      } else if (action === 'ai-history-clear') {
        if (WIN.confirm('确定清空本地所有 AI 历史修改记录吗？')) {
          saveAiHistoryStore([]);
          renderModalContent(true);
        }
      } else if (action === 'ai-toggle-ref-picker') {
        state.aiRefPickerOpen = !state.aiRefPickerOpen;
        renderModalContent(true);
      } else if (action === 'ai-toggle-ref-id') {
        const id = target.dataset.id || '';
        if (id) {
          const willSelect = !state.aiRefSelectedIds.has(id);
          if (willSelect) state.aiRefSelectedIds.add(id);
          else state.aiRefSelectedIds.delete(id);
          // v2.2.0: 严格就地局部更新，绝不触发整页重绘导致跳回顶部
          target.classList.toggle('selected', willSelect);
          const iconSpan = target.querySelector('span');
          if (iconSpan) iconSpan.textContent = willSelect ? '☑' : '☐';
          const btn = root.querySelector('#nnpr-ai-ref-toggle-btn');
          if (btn && !state.aiRefLoading) {
            btn.textContent = `勾选参考条目（已选 ${state.aiRefSelectedIds.size} 条）${state.aiRefPickerOpen ? '▲' : '▼'}`;
          }
          updateAiTokenMeterDom(root);
        }
      } else if (action === 'bb-stitch-open') {
        const gid = target.dataset.groupId || '';
        const gname = target.dataset.groupName || '';
        if (state.bbStitchGroupId === gid) {
          state.bbStitchGroupId = '';
        } else {
          state.bbStitchGroupId = gid;
          state.bbStitchGroupName = gname;
          state.bbStitchTargets = new Set();
          state.bbStitchSearch = '';
          state.bbStitchFolderMode = 'merge_or_create';
          state.bbStitchDupMode = 'skip';
          state.bbStitchNewFolderName = `${gname} · 来自${state.currentPreset || '原预设'}`;
        }
        renderModalContent(true);
      } else if (action === 'bb-stitch-close') {
        state.bbStitchGroupId = '';
        renderModalContent(true);
      } else if (action === 'bb-stitch-toggle-target') {
        const pName = target.dataset.preset || '';
        if (pName) {
          if (state.bbStitchTargets.has(pName)) state.bbStitchTargets.delete(pName);
          else state.bbStitchTargets.add(pName);
          renderModalContent(true);
        }
      } else if (action === 'bb-stitch-confirm') {
        executeBaiBaiFolderStitch();
      } else if (action === 'export-backup') exportBackup();
      else if (action === 'import-backup') root.querySelector('#nnpr-import-file')?.click();
      else if (action === 'copy-backup-text') copyBackupText();
      else if (action === 'toggle-paste-import') {
        state.showPasteImport = !state.showPasteImport;
        renderModalContent(true);
      } else if (action === 'confirm-paste-import') importBackupFromText();
      else if (action === 'open-changelog') openChangelogDialog();
      else if (action === 'toggle-remember-view') {
        state.store.rememberLastView = !state.store.rememberLastView;
        state.store.openDefaultMode = state.store.rememberLastView ? 'remember' : 'home';
        saveStore();
        renderModalContent(true);
      } else if (action === 'xt-sess-pick') {
        openXiantuanSessionPickerModal();
      } else if (action === 'set-font-preset') {
        const val = target.dataset.val || 'default';
        state.store.fontPreset = val;
        saveStore();
        applyCustomFontAndCss();
        if (val === 'local') {
          refreshSharedFontList().then(() => {
            loadLocalFontFromDb().then(() => renderModalContent(true));
          });
        } else {
          if (state.store.syncSharedFont === true) {
            broadcastSharedFontChange({ listUpdated: false, syncActive: true, id: '' });
          }
          renderModalContent(true);
        }
      } else if (action === 'pick-font-dir') {
        root.querySelector('#nnpr-local-font-dir')?.click();
      } else if (action === 'pick-font-files') {
        root.querySelector('#nnpr-local-font-file')?.click();
      } else if (action === 'refresh-shared-fonts') {
        refreshSharedFontList().then(() => {
          notify(`已刷新公共字体库（共 ${state.sharedFonts.length} 个字体）`, 'info');
          renderModalContent(true);
        });
      } else if (action === 'clear-shared-fonts') {
        clearAllSharedFonts();
      } else if (action === 'del-shared-font') {
        e.stopPropagation();
        deleteSharedFontById(target.dataset.id || '');
      } else if (action === 'select-shared-font') {
        selectSharedFontById(target.dataset.id || '');
      } else if (action === 'save-css-slot') {
        const name = (state.cssSlotNameInput || '').trim() || `皮肤 ${(state.store.customCssSlots || []).length + 1}`;
        const css = state.store.customCss || '';
        const slots = Array.isArray(state.store.customCssSlots) ? [...state.store.customCssSlots] : [];
        const existIdx = slots.findIndex((s) => s.name === name);
        let id = '';
        if (existIdx >= 0) {
          id = slots[existIdx].id;
          slots[existIdx] = { ...slots[existIdx], css, updatedAt: Date.now() };
        } else {
          id = 'css_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
          slots.unshift({ id, name, css, updatedAt: Date.now() });
        }
        state.store.customCssSlots = slots.slice(0, 20);
        state.store.activeCssSlotId = id;
        state.cssSlotNameInput = '';
        saveStore();
        pushAppearanceToShared(true);
        notify(`已保存皮肤槽位「${name}」`, 'success');
        renderModalContent(true);
      } else if (action === 'apply-css-slot') {
        const id = target.dataset.id || '';
        const slot = (state.store.customCssSlots || []).find((s) => s.id === id);
        if (slot) {
          state.store.activeCssSlotId = slot.id;
          state.store.customCss = slot.css || '';
          saveStore();
          applyCustomFontAndCss();
          pushAppearanceToShared(true);
          notify(`已切换皮肤「${slot.name}」`, 'success');
          renderModalContent(true);
        }
      } else if (action === 'del-css-slot') {
        e.stopPropagation();
        const id = target.dataset.id || '';
        state.store.customCssSlots = (state.store.customCssSlots || []).filter((s) => s.id !== id);
        if (state.store.activeCssSlotId === id) state.store.activeCssSlotId = '';
        saveStore();
        pushAppearanceToShared(true);
        notify('已删除该皮肤槽位', 'info');
        renderModalContent(true);
      } else if (action === 'clear-custom-css') {
        state.store.customCss = '';
        state.store.activeCssSlotId = '';
        saveStore();
        applyCustomFontAndCss();
        pushAppearanceToShared(true);
        notify('已清空当前自定义 CSS', 'info');
        renderModalContent(true);
      } else if (action === 'copy-ai-theme-md') {
        copyTextToClipboard(buildAiThemePromptMd()).then((ok) =>
          notify(ok ? '已复制《AI美化需求说明.md》，可直接发给 AI 生成皮肤' : '复制失败', ok ? 'success' : 'error')
        );
      } else if (action === 'export-ai-theme-md') {
        try {
          const BlobCtor = WIN.Blob || Blob;
          const URLApi = WIN.URL || URL;
          const blob = new BlobCtor([buildAiThemePromptMd()], { type: 'text/markdown;charset=utf-8' });
          const url = URLApi.createObjectURL(blob);
          const a = DOC.createElement('a');
          a.href = url;
          a.download = `${APP_NAME}_AI美化需求说明.md`;
          a.rel = 'noopener';
          a.style.display = 'none';
          DOC.body.appendChild(a);
          a.click();
          setTimeout(() => {
            try { a.remove(); URLApi.revokeObjectURL(url); } catch { /* ignore */ }
          }, 15000);
          notify('已导出 AI 美化需求说明书 (.md)', 'success');
        } catch (err) {
          notify(`导出失败：${err.message}，请改用复制`, 'warning');
        }
      } else if (action === 'prompt-big-edit') {
        const pid = target.dataset.id || '';
        const presetAtOpen = state.currentPreset;
        const p = state.prompts.find((x) => getPromptId(x) === pid);
        if (p && presetAtOpen) {
          const dKey = `${presetAtOpen}:${pid}`;
          const curText = dKey in state.inlinePreviewDrafts ? state.inlinePreviewDrafts[dKey] : p.content || '';
          openBigTextEditor({
            title: p.name || pid,
            subtitle: '保存后将立即写入当前预设条目正文（不改动采样参数）',
            initialText: curText,
            onSave: async (newVal) => {
              try {
                await PR.updatePrompts(presetAtOpen, (list) =>
                  list.map((item) => (getPromptId(item) === pid ? { ...item, content: newVal } : item))
                );
                p.content = newVal;
                delete state.inlinePreviewDrafts[dKey];
                notify(`已保存「${p.name || pid}」正文`, 'success');
                renderModalContent(true);
              } catch (err) {
                notify(`保存失败：${err?.message || '未知错误'}`, 'error');
              }
            },
          });
        }
      } else if (action === 'ai-card-big-edit') {
        const idx = Number(target.dataset.idx);
        const card = state.aiCards[idx];
        if (card) {
          openBigTextEditor({
            title: card.name || `卡片 #${idx + 1}`,
            subtitle: '修改仅更新此 AI 卡片内容，确认无误后再点写入目标预设',
            initialText: card.content || '',
            onSave: (newVal) => {
              card.content = newVal;
              renderModalContent(true);
            },
          });
        }
      } else if (action === 'ai-card-diff') {
        const idx = Number(target.dataset.idx);
        const card = state.aiCards[idx];
        if (card) {
          const targetPreset = state.aiWriteTargetPreset || state.currentPreset;
          const baseName = String(card.name || '').trim().toLowerCase();
          const pool = targetPreset === state.currentPreset ? state.prompts : [];
          let orig = pool.find((p) => String(p.name || '').trim().toLowerCase() === baseName);
          if (!orig && state.aiSelectedIds.size === 1) {
            const onlyId = Array.from(state.aiSelectedIds)[0];
            orig = state.prompts.find((p) => getPromptId(p) === onlyId);
          }
          if (!orig) {
            notify('当前预设中未找到同名原条目，将与空白对照显示全部新增内容', 'info');
          }
          openDiffSubdialog(
            card.name || `卡片 #${idx + 1}`,
            orig ? orig.content || '' : '',
            card.content || '',
            orig ? `原条目「${orig.name || ''}」` : '空白',
            'AI 新生成卡片'
          );
        }
      } else if (action === 'ai-history-diff') {
        const recId = target.dataset.recId || '';
        const itemName = target.dataset.itemName || '';
        const rec = aiHistoryStore.find((r) => r.id === recId);
        const it = rec && (rec.items || []).find((x) => (x.name || '') === itemName && x.beforeContent !== null);
        if (it) {
          openDiffSubdialog(it.name || '历史记录', it.beforeContent || '', it.afterContent || '', '修改前原版', '写入后新版');
        }
      }
    });

    root.addEventListener('mousedown', (e) => {
      if (e.target && e.target.closest && e.target.closest('.nnpr-char-btn, .nnpr-snippet-pill')) {
        e.preventDefault();
      }
    });

    root.addEventListener('change', (e) => {
      const el = e.target;
      if (el.classList.contains('nnpr-bb-picker')) {
        const picker = el.dataset.picker;
        if (picker === 'single-copy') state.copyBaiBaiChoice = el.value;
        else if (picker === 'batch-copy') state.batchCopyBaiBaiChoice = el.value;
        else if (picker === 'cross-missing') state.crossMissingBaiBaiChoice = el.value;
        else if (picker === 'ai-write') state.aiWriteBaiBaiChoice = el.value;
        else if (picker === 'wb-to-preset') state.wbW2pBaiBaiChoice = el.value;
        else if (picker === 'batch-new' && state.creatingPrompt) state.creatingPrompt.batchBaiBaiChoice = el.value;
        renderModalContent(true);
      } else if (el.id === 'nnpr-batch-new-delim-preset') {
        if (state.creatingPrompt) {
          if (el.value === 'custom') {
            state.creatingPrompt.batchUseCustomDelim = true;
            if (['===', '---', 'blank', ''].includes(state.creatingPrompt.batchCustomDelim)) {
              state.creatingPrompt.batchCustomDelim = '***';
            }
          } else {
            state.creatingPrompt.batchUseCustomDelim = false;
            state.creatingPrompt.batchCustomDelim = el.value;
          }
          refreshBatchNewPreview();
          renderModalContent(true);
        }
      } else if (el.id === 'nnpr-batch-new-keep-header') {
        if (state.creatingPrompt) {
          state.creatingPrompt.batchKeepHeader = el.checked;
          refreshBatchNewPreview();
          renderModalContent(true);
        }
      } else if (el.id === 'nnpr-batch-new-keep-xml') {
        if (state.creatingPrompt) {
          state.creatingPrompt.batchKeepXmlTag = el.checked;
          refreshBatchNewPreview();
          renderModalContent(true);
        }
      } else if (el.id === 'nnpr-batch-new-enabled') {
        if (state.creatingPrompt) state.creatingPrompt.batchEnabled = el.checked;
      } else if (el.id === 'nnpr-batch-new-pool') {
        if (state.creatingPrompt) {
          state.creatingPrompt.batchPoolChoice = el.value;
          renderModalContent(true);
        }
      } else if (el.classList.contains('nnpr-batch-new-chk')) {
        const idx = Number(el.dataset.idx);
        if (state.creatingPrompt?.batchItems?.[idx]) {
          state.creatingPrompt.batchItems[idx].selected = el.checked;
          updateBatchNewPreviewDom();
        }
      } else if (el.id === 'nnpr-backup-inc-keys') {
        state.includeApiKeyInBackup = el.checked;
        renderModalContent(true);
      } else if (el.id === 'nnpr-ai-stream-chk') {
        aiApiStore.streamEnabled = el.checked;
        saveAiApiStore();
      } else if (el.id === 'nnpr-ai-quick-api') {
        if (el.value === 'main') aiApiStore.apiMode = 'main';
        else if (el.value.startsWith('custom:')) {
          aiApiStore.apiMode = 'custom';
          aiApiStore.activeCustomApiId = el.value.slice(7);
        }
        saveAiApiStore();
      } else if (el.id === 'nnpr-ai-target-count') {
        state.aiTargetCount = Number(el.value) || 0;
      } else if (el.id === 'nnpr-ai-fetched-model-sel') {
        if (el.value) {
          const mIn = root.querySelector('#nnpr-ai-api-model');
          if (mIn) mIn.value = el.value;
        }
      } else if (el.id === 'nnpr-ai-write-target') {
        state.aiWriteTargetPreset = el.value;
        loadBaiBaiGroupsForPreset(el.value, false).then(() => renderModalContent(true));
        renderModalContent(true);
      } else if (el.id === 'nnpr-ai-write-mode') {
        state.aiWriteMode = el.value;
        renderModalContent(true);
      } else if (el.id === 'nnpr-bb-stitch-folder-mode') {
        state.bbStitchFolderMode = el.value;
        renderModalContent(true);
      } else if (el.id === 'nnpr-bb-stitch-dup-mode') {
        state.bbStitchDupMode = el.value;
      } else if (el.id === 'nnpr-ai-ref-preset') {
        state.aiRefPickerOpen = Boolean(el.value);
        loadAiRefPresetPrompts(el.value);
      } else if (el.classList.contains('nnpr-ai-card-chk')) {
        const idx = Number(el.dataset.idx);
        if (state.aiCards[idx]) {
          state.aiCards[idx].selected = el.checked;
          renderModalContent(true);
        }
      } else if (el.classList.contains('nnpr-ai-card-en')) {
        const idx = Number(el.dataset.idx);
        if (state.aiCards[idx]) state.aiCards[idx].enabled = el.checked;
      } else if (el.classList.contains('nnpr-ai-card-field') && el.tagName === 'SELECT') {
        const idx = Number(el.dataset.idx);
        const f = el.dataset.field;
        if (state.aiCards[idx] && f) {
          state.aiCards[idx][f] = el.value;
          if (f === 'posType') renderModalContent(true);
        }
      } else if (el.classList.contains('nnpr-rx-chk')) {
        const id = el.dataset.id;
        const field = el.dataset.field;
        const rx = state.regexes.find((item) => getRegexId(item) === id);
        if (rx && field) {
          const d = getOrCreateRegexDraft(rx);
          d[field] = el.checked;
        }
      } else if (el.classList.contains('nnpr-set-role')) {
        const id = el.dataset.id;
        const p = state.prompts.find((item) => getPromptId(item) === id);
        if (!p) return;
        p.role = el.value;
        queuePromptPatch(id, { role: el.value });
        renderModalContent(true);
      } else if (el.classList.contains('nnpr-set-postype')) {
        const id = el.dataset.id;
        const p = state.prompts.find((item) => getPromptId(item) === id);
        if (!p) return;
        const curPos = getPromptPositionInfo(p);
        const nextPos = { ...curPos, type: el.value };
        applyPromptPosition(p, nextPos);
        queuePromptPatch(id, { position: nextPos });
        renderModalContent(true);
      }
    });

    let appearanceDebounceTimer = null;
    const scheduleAppearanceSave = () => {
      clearTimeout(appearanceDebounceTimer);
      appearanceDebounceTimer = setTimeout(() => {
        saveStore();
        pushAppearanceToShared(true);
      }, 260);
    };
    const restoreSearchFocus = (id, val) => {
      const next = root.querySelector('#' + id);
      if (next) {
        try { next.focus({ preventScroll: true }); } catch { next.focus(); }
        try { next.setSelectionRange(val.length, val.length); } catch { /* ignore */ }
      }
    };
    root.addEventListener('compositionstart', () => { state.imeComposing = true; });
    root.addEventListener('compositionend', (e) => {
      state.imeComposing = false;
      const el = e.target;
      if (el && (el.id === 'nnpr-batch-new-raw' || el.id === 'nnpr-batch-new-delim') && state.creatingPrompt) {
        if (el.id === 'nnpr-batch-new-raw') state.creatingPrompt.batchRawText = el.value;
        else state.creatingPrompt.batchCustomDelim = el.value;
        scheduleBatchNewPreviewUpdate(150);
        return;
      }
      if (el && ['nnpr-ai-source-search', 'nnpr-ai-ref-search', 'nnpr-bb-stitch-search'].includes(el.id)) {
        if (el.id === 'nnpr-ai-source-search') state.aiSourceSearch = el.value;
        else if (el.id === 'nnpr-ai-ref-search') state.aiRefSearch = el.value;
        else if (el.id === 'nnpr-bb-stitch-search') state.bbStitchSearch = el.value;
        renderModalContent(true);
        restoreSearchFocus(el.id, el.value);
      }
    });

    root.addEventListener('input', (e) => {
      const el = e.target;
      if (el.classList.contains('nnpr-bb-newname')) {
        const picker = el.dataset.picker;
        if (picker === 'single-copy') state.copyBaiBaiNewName = el.value;
        else if (picker === 'batch-copy') state.batchCopyBaiBaiNewName = el.value;
        else if (picker === 'cross-missing') state.crossMissingBaiBaiNewName = el.value;
        else if (picker === 'ai-write') state.aiWriteBaiBaiNewName = el.value;
        else if (picker === 'wb-to-preset') state.wbW2pBaiBaiNewName = el.value;
        else if (picker === 'batch-new' && state.creatingPrompt) state.creatingPrompt.batchBaiBaiNewName = el.value;
      } else if (el.id === 'nnpr-batch-new-raw') {
        if (state.creatingPrompt) {
          state.creatingPrompt.batchRawText = el.value;
          if (!state.imeComposing) {
            scheduleBatchNewPreviewUpdate(150);
          }
        }
      } else if (el.id === 'nnpr-batch-new-delim') {
        if (state.creatingPrompt) {
          state.creatingPrompt.batchCustomDelim = el.value;
          if (!state.imeComposing) {
            scheduleBatchNewPreviewUpdate(150);
          }
        }
      } else if (el.id === 'nnpr-batch-new-pool-name') {
        if (state.creatingPrompt) state.creatingPrompt.batchPoolNewName = el.value;
      } else if (el.classList.contains('nnpr-batch-new-title-in')) {
        const idx = Number(el.dataset.idx);
        if (state.creatingPrompt?.batchItems?.[idx]) {
          state.creatingPrompt.batchItems[idx].name = el.value;
        }
      } else if (el.id === 'nnpr-ai-source-search') {
        state.aiSourceSearch = el.value;
        if (!state.imeComposing) { renderModalContent(true); restoreSearchFocus(el.id, el.value); }
      } else if (el.id === 'nnpr-ai-ref-search') {
        state.aiRefSearch = el.value;
        if (!state.imeComposing) { renderModalContent(true); restoreSearchFocus(el.id, el.value); }
      } else if (el.id === 'nnpr-bb-stitch-search') {
        state.bbStitchSearch = el.value;
        if (!state.imeComposing) { renderModalContent(true); restoreSearchFocus(el.id, el.value); }
      } else if (el.id === 'nnpr-bb-stitch-new-name') {
        state.bbStitchNewFolderName = el.value;
      } else if (el.id === 'nnpr-ai-version-tag') {
        state.aiVersionTag = el.value;
      } else if (el.id === 'nnpr-ai-extra-source') {
        state.aiExtraSourceText = el.value;
        updateAiTokenMeterDom(root);
      } else if (el.id === 'nnpr-ai-instruction') {
        state.aiInstruction = el.value;
        updateAiTokenMeterDom(root);
      } else if (el.id === 'nnpr-css-slot-name') {
        state.cssSlotNameInput = el.value;
      } else if (el.id === 'nnpr-custom-css-ta') {
        state.store.customCss = el.value;
        applyCustomFontAndCss();
        scheduleAppearanceSave();
      } else if (el.id === 'nnpr-custom-font-url') {
        state.store.customFontUrl = el.value.trim();
        applyCustomFontAndCss();
        saveStore();
      } else if (el.id === 'nnpr-custom-font-name') {
        state.store.customFontName = el.value.trim();
        applyCustomFontAndCss();
        saveStore();
      } else if (el.classList.contains('nnpr-ai-card-field') && el.tagName !== 'SELECT') {
        const idx = Number(el.dataset.idx);
        const f = el.dataset.field;
        if (state.aiCards[idx] && f) {
          state.aiCards[idx][f] = f === 'depth' || f === 'order' ? Number(el.value) || 0 : el.value;
        }
      } else if (el.classList.contains('nnpr-rx-field')) {
        const id = el.dataset.id;
        const field = el.dataset.field;
        const rx = state.regexes.find((item) => getRegexId(item) === id);
        if (rx && field) {
          const d = getOrCreateRegexDraft(rx);
          d[field] = el.value;
        }
      } else if (el.classList.contains('nnpr-set-depth')) {
        const id = el.dataset.id;
        const p = state.prompts.find((item) => getPromptId(item) === id);
        if (!p) return;
        const curPos = getPromptPositionInfo(p);
        const nextPos = { ...curPos, type: 'in_chat', depth: parseInt(el.value, 10) || 0 };
        applyPromptPosition(p, nextPos);
        queuePromptPatch(id, { position: nextPos });
      } else if (el.classList.contains('nnpr-set-order')) {
        const id = el.dataset.id;
        const p = state.prompts.find((item) => getPromptId(item) === id);
        if (!p) return;
        const curPos = getPromptPositionInfo(p);
        const nextPos = { ...curPos, type: 'in_chat', order: parseInt(el.value, 10) || 0 };
        applyPromptPosition(p, nextPos);
        queuePromptPatch(id, { position: nextPos });
      }
    });
  }

  function bindDynamicInputEvents(root) {
    const bindSearch = (id, key, preserveScroll = false) => {
      const input = root.querySelector(`#${id}`);
      if (!input) return;
      let composing = false;
      let debounceTimer = null;
      const runFilter = (el) => {
        state[key] = el.value;
        if (key === 'homeSearch') state.allPresetsLimit = PAGE_SIZE;
        if (key === 'promptSearch') state.ungroupedRenderLimit = 80;
        const pos = typeof el.selectionStart === 'number' ? el.selectionStart : el.value.length;
        renderModalContent(preserveScroll);
        const nextEl = DOC.getElementById(id);
        if (nextEl) {
          try { nextEl.focus({ preventScroll: true }); } catch { nextEl.focus(); }
          try { nextEl.setSelectionRange(pos, pos); } catch { /* ignore */ }
        }
      };
      const scheduleFilter = (el) => {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          debounceTimer = null;
          if (!el || !el.isConnected) return;
          runFilter(el);
        }, 150);
      };
      input.addEventListener('compositionstart', () => {
        composing = true;
        if (debounceTimer) { clearTimeout(debounceTimer); debounceTimer = null; }
      });
      input.addEventListener('compositionend', (e) => {
        composing = false;
        scheduleFilter(e.target);
      });
      input.addEventListener('input', (e) => {
        state[key] = e.target.value;
        if (!composing) scheduleFilter(e.target);
      });
    };

    bindSearch('nnpr-home-search', 'homeSearch', false);
    bindSearch('nnpr-prompt-search', 'promptSearch', false);
    bindSearch('nnpr-regex-search', 'regexSearch', false);
    bindSearch('nnpr-rx-copy-search', 'regexCopyTargetSearch', true);
    bindSearch('nnpr-rx-batch-copy-search', 'regexBatchCopySearch', true);
    bindSearch('nnpr-sub-entry-search', 'subEntrySearch', false);
    bindSearch('nnpr-copy-target-search', 'copyTargetSearch', true);
    bindSearch('nnpr-batch-copy-search', 'batchCopySearch', true);
    bindSearch('nnpr-folder-prompt-search', 'folderPromptSearch', true);
    bindSearch('nnpr-cross-scope-search', 'crossScopeSearch', true);
    bindSearch('nnpr-cross-cmp-search', 'crossCompareSearch', true);
    bindSearch('nnpr-wb-src-book-search', 'wbSrcBookSearch', true);
    bindSearch('nnpr-wb-src-entry-search', 'wbSrcEntrySearch', true);
    bindSearch('nnpr-wb-dst-preset-search', 'wbDstPresetSearch', true);
    bindSearch('nnpr-wb-p2w-entry-search', 'wbP2wEntrySearch', true);
    bindSearch('nnpr-wb-p2w-dst-search', 'wbP2wDstBookSearch', true);
    root.querySelector('#nnpr-open-default-mode')?.addEventListener('change', (e) => {
      state.store.openDefaultMode = e.target.value;
      state.store.rememberLastView = e.target.value === 'remember';
      saveStore();
      notify('已保存默认打开页面设置', 'success');
    });
    root.querySelector('#nnpr-ufo-enabled')?.addEventListener('change', (e) => {
      saveSharedUfoConfig({ enabled: e.target.checked });
      mountEntryButtons();
      syncSharedUfoFab();
      renderModalContent(true);
    });
    root.querySelector('#nnpr-ufo-hide-single')?.addEventListener('change', (e) => {
      saveSharedUfoConfig({ hideSingleFabs: e.target.checked });
      mountEntryButtons();
      syncSharedUfoFab();
    });
    root.querySelector('#nnpr-ufo-show-hdr')?.addEventListener('change', (e) => {
      saveSharedUfoConfig({ showHeaderUfoBtn: e.target.checked });
      renderModalContent(true);
    });
    root.querySelector('#nnpr-ufo-click-mode')?.addEventListener('change', (e) => {
      saveSharedUfoConfig({ clickMode: e.target.value });
    });
    root.querySelector('#nnpr-ufo-quick-target')?.addEventListener('change', (e) => {
      saveSharedUfoConfig({ quickTarget: e.target.value });
    });

    root.querySelector('#nnpr-wb-w2p-enable')?.addEventListener('change', (e) => {
      state.wbW2pEnableMode = e.target.value;
    });
    root.querySelector('#nnpr-wb-w2p-pos')?.addEventListener('change', (e) => {
      state.wbW2pPosMode = e.target.value;
    });
    root.querySelector('#nnpr-wb-w2p-dup')?.addEventListener('change', (e) => {
      state.wbW2pDupMode = e.target.value;
    });
    root.querySelector('#nnpr-wb-p2w-preset-sel')?.addEventListener('change', (e) => {
      loadCrossP2wSourcePrompts(e.target.value);
    });
    root.querySelector('#nnpr-wb-p2w-new-name')?.addEventListener('input', (e) => {
      state.wbP2wNewBookName = e.target.value;
    });
    root.querySelector('#nnpr-wb-p2w-trigger')?.addEventListener('change', (e) => {
      state.wbP2wTriggerMode = e.target.value;
    });
    root.querySelector('#nnpr-wb-p2w-relpos')?.addEventListener('change', (e) => {
      state.wbP2wRelPos = e.target.value;
    });
    root.querySelector('#nnpr-wb-p2w-enable')?.addEventListener('change', (e) => {
      state.wbP2wEnableMode = e.target.value;
    });
    root.querySelector('#nnpr-wb-p2w-dup')?.addEventListener('change', (e) => {
      state.wbP2wDupMode = e.target.value;
    });

    root.querySelector('#nnpr-sub-name')?.addEventListener('input', (e) => {
      if (state.editingSubPreset) state.editingSubPreset.name = e.target.value;
    });
    root.querySelector('#nnpr-folder-name')?.addEventListener('input', (e) => {
      if (state.editingFolder) state.editingFolder.name = e.target.value;
    });
    root.querySelector('#nnpr-single-select')?.addEventListener('change', (e) => {
      const id = e.target.value;
      const found = state.prompts.find((item) => getPromptId(item) === id);
      if (found) {
        state.selectedPromptId = id;
        const dKey = `${state.currentPreset}:${id}`;
        const savedDraft = state.unsavedDrafts[dKey];
        state.singleDraftName = savedDraft ? savedDraft.name : found.name || '';
        state.singleDraftContent = savedDraft ? savedDraft.content : found.content || '';
        renderModalContent(true);
      }
    });
    root.querySelector('#nnpr-single-name')?.addEventListener('input', (e) => {
      state.singleDraftName = e.target.value;
      if (state.currentPreset && state.selectedPromptId) {
        state.unsavedDrafts[`${state.currentPreset}:${state.selectedPromptId}`] = {
          name: state.singleDraftName,
          content: state.singleDraftContent,
        };
      }
    });
    root.querySelector('#nnpr-single-textarea')?.addEventListener('input', (e) => {
      state.singleDraftContent = e.target.value;
      if (state.currentPreset && state.selectedPromptId) {
        state.unsavedDrafts[`${state.currentPreset}:${state.selectedPromptId}`] = {
          name: state.singleDraftName,
          content: state.singleDraftContent,
        };
      }
      const infoEl = root.querySelector('#nnpr-single-token-info');
      if (infoEl) {
        infoEl.textContent = `约 ${e.target.value.length} 字 / ~${estimateTokens(e.target.value)} tokens`;
      }
    });
    root.querySelectorAll('.nnpr-inline-preview-ta').forEach((ta) => {
      ta.addEventListener('input', (e) => {
        const pid = ta.dataset.id;
        const val = e.target.value;
        const dKey = `${state.currentPreset}:${pid}`;
        state.inlinePreviewDrafts[dKey] = val;
        const orig = state.prompts.find((item) => getPromptId(item) === pid);
        if (orig) {
          state.unsavedDrafts[dKey] = {
            name: state.unsavedDrafts[dKey]?.name ?? orig.name ?? '',
            content: val,
          };
        }
        const infoEl = root.querySelector(`[data-preview-info="${CSS.escape ? CSS.escape(pid) : pid}"]`);
        if (infoEl) {
          const dirty = orig && val !== (orig.content || '');
          infoEl.textContent = `📝 快速预览与修改 · 约 ${val.length} 字 / ~${estimateTokens(val)} tokens${
            dirty ? ' · 未保存' : ''
          }`;
        }
      });
    });

    const updateSingleFindCount = () => {
      const cntEl = root.querySelector('#nnpr-single-find-count');
      if (cntEl) {
        cntEl.textContent = state.singleFindText
          ? `匹配 ${countSingleFindMatches(state.singleDraftContent, state.singleFindText, state.singleFindCase)} 处`
          : '输入查找词';
      }
    };
    root.querySelector('#nnpr-single-find')?.addEventListener('input', (e) => {
      state.singleFindText = e.target.value;
      updateSingleFindCount();
    });
    root.querySelector('#nnpr-single-replace')?.addEventListener('input', (e) => {
      state.singleReplaceText = e.target.value;
    });
    root.querySelector('#nnpr-single-find-case')?.addEventListener('change', (e) => {
      state.singleFindCase = e.target.checked;
      updateSingleFindCount();
    });
    root.querySelector('#nnpr-single-skip-macros')?.addEventListener('change', (e) => {
      state.singleSkipMacros = e.target.checked;
      updateSingleFindCount();
    });
    root.querySelector('#nnpr-single-whole-word')?.addEventListener('change', (e) => {
      state.singleWholeWord = e.target.checked;
      updateSingleFindCount();
    });
    root.querySelector('#nnpr-batch-find')?.addEventListener('input', (e) => {
      state.batchFind = e.target.value;
      state.batchPreview = null;
    });
    root.querySelector('#nnpr-batch-replace')?.addEventListener('input', (e) => {
      state.batchReplace = e.target.value;
    });
    root.querySelector('#nnpr-batch-scope')?.addEventListener('change', (e) => {
      state.batchScope = e.target.value;
      state.batchPreview = null;
      renderModalContent(true);
    });
    root.querySelector('#nnpr-batch-case')?.addEventListener('change', (e) => {
      state.batchCaseSensitive = e.target.checked;
      state.batchPreview = null;
      renderModalContent(true);
    });
    root.querySelector('#nnpr-batch-skip-macros')?.addEventListener('change', (e) => {
      state.batchSkipMacros = e.target.checked;
      state.batchPreview = null;
      renderModalContent(true);
    });
    root.querySelector('#nnpr-batch-whole-word')?.addEventListener('change', (e) => {
      state.batchWholeWord = e.target.checked;
      state.batchPreview = null;
      renderModalContent(true);
    });

    root.querySelector('#nnpr-new-prompt-name')?.addEventListener('input', (e) => {
      if (state.creatingPrompt) state.creatingPrompt.name = e.target.value;
    });
    root.querySelector('#nnpr-new-prompt-role')?.addEventListener('change', (e) => {
      if (state.creatingPrompt) state.creatingPrompt.role = e.target.value;
    });
    root.querySelector('#nnpr-new-prompt-postype')?.addEventListener('change', (e) => {
      if (!state.creatingPrompt) return;
      state.creatingPrompt.posType = e.target.value;
      const show = e.target.value === 'in_chat';
      const dEl = root.querySelector('#nnpr-new-prompt-depth');
      const oEl = root.querySelector('#nnpr-new-prompt-order');
      if (dEl) dEl.style.display = show ? '' : 'none';
      if (oEl) oEl.style.display = show ? '' : 'none';
    });
    root.querySelector('#nnpr-new-prompt-depth')?.addEventListener('input', (e) => {
      if (!state.creatingPrompt) return;
      const n = parseInt(e.target.value, 10);
      state.creatingPrompt.depth = Number.isFinite(n) ? n : 0;
    });
    root.querySelector('#nnpr-new-prompt-order')?.addEventListener('input', (e) => {
      if (!state.creatingPrompt) return;
      const n = parseInt(e.target.value, 10);
      state.creatingPrompt.order = Number.isFinite(n) ? n : 0;
    });

    // v2.2.0: 排序模式 ☰ 拖动手柄（支持手机端触摸 + 鼠标，仅手柄阻断滚屏）
    if (state.sortMode) {
      const handles = root.querySelectorAll('.nnpr-drag-handle[data-drag-id]');
      handles.forEach((handle) => {
        const startDrag = (startEv) => {
          const dragId = handle.dataset.dragId;
          const srcRow = handle.closest('.nnpr-row-wrap[data-sort-pid]');
          if (!dragId || !srcRow) return;
          startEv.preventDefault();
          srcRow.classList.add('nnpr-dragging');
          let lastTargetRow = null;
          let dropPos = 'after';

          const clearIndicators = () => {
            root.querySelectorAll('.nnpr-drop-before, .nnpr-drop-after').forEach((el) => {
              el.classList.remove('nnpr-drop-before', 'nnpr-drop-after');
            });
          };

          const onMove = (moveEv) => {
            const pt = moveEv.touches ? moveEv.touches[0] : moveEv;
            if (!pt) return;
            if (moveEv.cancelable) moveEv.preventDefault();
            const rows = Array.from(root.querySelectorAll('.nnpr-row-wrap[data-sort-pid]'));
            let hitRow = null;
            let hitPos = 'after';
            for (const r of rows) {
              const rect = r.getBoundingClientRect();
              if (pt.clientY >= rect.top && pt.clientY <= rect.bottom) {
                hitRow = r;
                hitPos = pt.clientY < rect.top + rect.height / 2 ? 'before' : 'after';
                break;
              }
            }
            clearIndicators();
            if (hitRow && hitRow.dataset.sortPid !== dragId) {
              lastTargetRow = hitRow;
              dropPos = hitPos;
              hitRow.classList.add(hitPos === 'before' ? 'nnpr-drop-before' : 'nnpr-drop-after');
            } else {
              lastTargetRow = null;
            }
          };

          const onEnd = () => {
            WIN.removeEventListener('mousemove', onMove);
            WIN.removeEventListener('mouseup', onEnd);
            WIN.removeEventListener('touchmove', onMove);
            WIN.removeEventListener('touchend', onEnd);
            WIN.removeEventListener('touchcancel', onEnd);
            srcRow.classList.remove('nnpr-dragging');
            clearIndicators();
            const targetId = lastTargetRow?.dataset?.sortPid || '';
            if (targetId && targetId !== dragId) {
              reorderPromptsInPreset(state.currentPreset, {
                ids: [dragId],
                targetId,
                position: dropPos,
                label: '拖动排序',
              }).then(() => renderModalContent(true));
            }
          };

          WIN.addEventListener('mousemove', onMove, { passive: false });
          WIN.addEventListener('mouseup', onEnd);
          WIN.addEventListener('touchmove', onMove, { passive: false });
          WIN.addEventListener('touchend', onEnd);
          WIN.addEventListener('touchcancel', onEnd);
        };
        handle.addEventListener('mousedown', startDrag);
        handle.addEventListener('touchstart', startDrag, { passive: false });
      });
    }

    root.querySelector('#nnpr-new-prompt-insert')?.addEventListener('change', (e) => {
      if (state.creatingPrompt) {
        state.creatingPrompt.insertAt = e.target.value;
        renderModalContent(true);
      }
    });
    root.querySelector('#nnpr-cross-missing-pos')?.addEventListener('change', (e) => {
      state.crossMissingInsertPos = e.target.value || 'default';
      if (state.crossMissingInsertPos !== 'default' && !state.crossMissingInsertAnchorId && state.prompts.length > 0) {
        state.crossMissingInsertAnchorId = getPromptId(state.prompts[0]);
      }
      renderModalContent(true);
    });
    root.querySelector('#nnpr-cross-missing-anchor')?.addEventListener('change', (e) => {
      state.crossMissingInsertAnchorId = e.target.value || '';
    });
    root.querySelector('#nnpr-new-prompt-anchor')?.addEventListener('change', (e) => {
      if (state.creatingPrompt) state.creatingPrompt.insertAnchorId = e.target.value;
    });
    root.querySelector('#nnpr-new-prompt-folder')?.addEventListener('change', (e) => {
      if (state.creatingPrompt) state.creatingPrompt.folderId = e.target.value;
    });
    root.querySelector('#nnpr-new-prompt-content')?.addEventListener('input', (e) => {
      if (state.creatingPrompt) state.creatingPrompt.content = e.target.value;
    });

    root.querySelector('#nnpr-cross-ref-select')?.addEventListener('change', (e) => {
      state.crossRefPreset = e.target.value;
      state.crossCompareTargets.delete(state.crossRefPreset);
      state.crossCompareResult = null;
      renderModalContent(true);
    });
    root.querySelector('#nnpr-migrate-old-select')?.addEventListener('change', (e) => {
      state.migrateOldPreset = e.target.value;
      state.migrateReport = null;
      renderModalContent(true);
    });
    root.querySelector('#nnpr-migrate-new-select')?.addEventListener('change', (e) => {
      state.migrateNewPreset = e.target.value;
      state.migrateReport = null;
      renderModalContent(true);
    });
    root.querySelector('#nnpr-migrate-opt-switches')?.addEventListener('change', (e) => {
      state.migrateOptSwitches = Boolean(e.target.checked);
    });
    root.querySelector('#nnpr-migrate-opt-subs')?.addEventListener('change', (e) => {
      state.migrateOptSubPresets = Boolean(e.target.checked);
    });
    root.querySelector('#nnpr-migrate-opt-locked')?.addEventListener('change', (e) => {
      state.migrateOptLocked = Boolean(e.target.checked);
    });
    root.querySelector('#nnpr-cross-batch-find')?.addEventListener('input', (e) => {
      state.crossBatchFind = e.target.value;
      state.crossBatchPreview = null;
    });
    root.querySelector('#nnpr-cross-batch-replace')?.addEventListener('input', (e) => {
      state.crossBatchReplace = e.target.value;
    });
    root.querySelector('#nnpr-cross-batch-scope')?.addEventListener('change', (e) => {
      state.crossBatchScope = e.target.value;
      state.crossBatchPreview = null;
      renderModalContent(true);
    });
    root.querySelector('#nnpr-cross-batch-case')?.addEventListener('change', (e) => {
      state.crossBatchCase = e.target.checked;
      state.crossBatchPreview = null;
      renderModalContent(true);
    });
    root.querySelector('#nnpr-cross-batch-skip-macros')?.addEventListener('change', (e) => {
      state.crossBatchSkipMacros = e.target.checked;
      state.crossBatchPreview = null;
      renderModalContent(true);
    });
    root.querySelector('#nnpr-cross-batch-whole-word')?.addEventListener('change', (e) => {
      state.crossBatchWholeWord = e.target.checked;
      state.crossBatchPreview = null;
      renderModalContent(true);
    });
    root.querySelector('#nnpr-paste-import-ta')?.addEventListener('input', (e) => {
      state.pasteImportText = e.target.value;
    });
    root.querySelector('#nnpr-cross-merge-ta')?.addEventListener('input', (e) => {
      state.crossMergeDraft = e.target.value;
    });
    root.querySelector('#nnpr-cross-batch-edit-ta')?.addEventListener('input', (e) => {
      if (state.crossBatchEditTarget) state.crossBatchEditTarget.content = e.target.value;
    });

    root.querySelector('#nnpr-glass-opacity')?.addEventListener('input', (e) => {
      state.store.glassOpacity = Number(e.target.value);
      const valEl = root.querySelector('#nnpr-glass-op-val');
      if (valEl) valEl.textContent = `${state.store.glassOpacity}%`;
      applyGlassCustomStyle(root);
      saveStore();
      pushAppearanceToShared(true);
    });
    root.querySelector('#nnpr-glass-blur')?.addEventListener('input', (e) => {
      state.store.glassBlur = Number(e.target.value);
      const valEl = root.querySelector('#nnpr-glass-blur-val');
      if (valEl) valEl.textContent = `${state.store.glassBlur}px`;
      applyGlassCustomStyle(root);
      saveStore();
      pushAppearanceToShared(true);
    });
    root.querySelector('#nnpr-batch-folder-sel')?.addEventListener('change', (e) => {
      state.batchMoveFolderId = e.target.value;
      renderModalContent(true);
    });
    root.querySelector('#nnpr-batch-new-folder-name')?.addEventListener('input', (e) => {
      state.batchNewFolderName = e.target.value;
    });
    root.querySelector('#nnpr-cross-find-input')?.addEventListener('input', (e) => {
      state.crossFindQuery = e.target.value;
    });
    root.querySelector('#nnpr-cross-find-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') runCrossFindPrompts();
    });
    root.querySelector('#nnpr-float-icon-input')?.addEventListener('input', (e) => {
      const v = e.target.value.trim();
      if (v) {
        state.store.floatingIcon = v.slice(0, 4);
        saveStore();
        updateFloatingButton();
      }
    });
    root.querySelector('#nnpr-float-size')?.addEventListener('input', (e) => {
      state.store.floatingSize = Number(e.target.value);
      const valEl = root.querySelector('#nnpr-float-size-val');
      if (valEl) valEl.textContent = `${state.store.floatingSize}px`;
      saveStore();
      updateFloatingButton();
    });
    root.querySelector('#nnpr-float-idle-op')?.addEventListener('input', (e) => {
      state.store.floatingIdleOpacity = Number(e.target.value);
      const valEl = root.querySelector('#nnpr-float-idle-val');
      if (valEl) valEl.textContent = `${state.store.floatingIdleOpacity}%`;
      saveStore();
      updateFloatingButton();
    });
    root.querySelector('#nnpr-float-tuck')?.addEventListener('input', (e) => {
      state.store.floatingTuckDepth = Math.max(0, Math.min(80, Number(e.target.value) || 0));
      const valEl = root.querySelector('#nnpr-float-tuck-val');
      if (valEl) valEl.textContent = `${state.store.floatingTuckDepth}%`;
      saveStore();
      updateFloatingButton();
    });
    root.querySelector('#nnpr-font-size')?.addEventListener('input', (e) => {
      state.store.fontSize = Math.max(12, Math.min(18, Number(e.target.value) || 13));
      const valEl = root.querySelector('#nnpr-font-size-val');
      if (valEl) valEl.textContent = `${state.store.fontSize}px`;
      applyCustomFontAndCss();
      saveStore();
      pushAppearanceToShared(true);
    });
    root.querySelector('#nnpr-chk-ai-shared-banned')?.addEventListener('change', (e) => {
      state.store.aiAttachSharedBanned = e.target.checked;
      saveStore();
    });
    root.querySelector('#nnpr-xt-input')?.addEventListener('input', (e) => {
      const el = e.target;
      state.xtInput = el.value;
      el.style.height = 'auto';
      el.style.height = Math.min(190, Math.max(76, el.scrollHeight)) + 'px';
    });
    // v2.3.2: 已移除废弃的 #nnpr-xt-sess-sel 与 #nnpr-xt-api-sel 监听
    root.querySelector('#nnpr-chk-sync-shared-font')?.addEventListener('change', (e) => {
      state.store.syncSharedFont = e.target.checked;
      saveStore();
      if (state.store.syncSharedFont && state.store.fontPreset === 'local' && state.store.localFontId) {
        broadcastSharedFontChange({
          listUpdated: false,
          syncActive: true,
          id: state.store.localFontId,
          name: state.store.localFontName,
          size: state.store.localFontSize,
        });
      }
      notify(state.store.syncSharedFont ? '已开启全家桶公共字体联动同步' : '已关闭全家桶字体联动（仅本插件生效）', 'info');
    });
    root.querySelector('#nnpr-local-font-dir')?.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length) importLocalFontFiles(e.target.files);
      e.target.value = '';
    });
    root.querySelector('#nnpr-local-font-file')?.addEventListener('change', (e) => {
      if (e.target.files && e.target.files.length) importLocalFontFiles(e.target.files);
      e.target.value = '';
    });
    root.querySelector('#nnpr-new-rx-name')?.addEventListener('input', (e) => {
      if (state.creatingRegex) state.creatingRegex.script_name = e.target.value;
    });
    root.querySelector('#nnpr-new-rx-find')?.addEventListener('input', (e) => {
      if (state.creatingRegex) state.creatingRegex.find_regex = e.target.value;
    });
    root.querySelector('#nnpr-new-rx-replace')?.addEventListener('input', (e) => {
      if (state.creatingRegex) state.creatingRegex.replace_string = e.target.value;
    });
    root.querySelector('#nnpr-new-rx-user')?.addEventListener('change', (e) => {
      if (state.creatingRegex) state.creatingRegex.user_input = e.target.checked;
    });
    root.querySelector('#nnpr-new-rx-ai')?.addEventListener('change', (e) => {
      if (state.creatingRegex) state.creatingRegex.ai_output = e.target.checked;
    });
    root.querySelector('#nnpr-new-rx-slash')?.addEventListener('change', (e) => {
      if (state.creatingRegex) state.creatingRegex.slash_command = e.target.checked;
    });
    root.querySelector('#nnpr-new-rx-wi')?.addEventListener('change', (e) => {
      if (state.creatingRegex) state.creatingRegex.world_info = e.target.checked;
    });
    root.querySelector('#nnpr-new-rx-disp')?.addEventListener('change', (e) => {
      if (state.creatingRegex) state.creatingRegex.display = e.target.checked;
    });
    root.querySelector('#nnpr-new-rx-prompt')?.addEventListener('change', (e) => {
      if (state.creatingRegex) state.creatingRegex.prompt = e.target.checked;
    });
    root.querySelector('#nnpr-new-rx-edit')?.addEventListener('change', (e) => {
      if (state.creatingRegex) state.creatingRegex.run_on_edit = e.target.checked;
    });
    root.querySelector('#nnpr-new-rx-min')?.addEventListener('input', (e) => {
      if (state.creatingRegex) state.creatingRegex.min_depth = e.target.value;
    });
    root.querySelector('#nnpr-new-rx-max')?.addEventListener('input', (e) => {
      if (state.creatingRegex) state.creatingRegex.max_depth = e.target.value;
    });
    root.querySelector('#nnpr-import-file')?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) importBackup(f);
    });
  }

  function init() {
    syncAllFromSharedHub(true);
    injectStyles();
    mountEntryButtons();

    // 入口存在性自检重试（兼容手机端与慢加载场景：魔法棒 + 拓展栏 + 悬浮球）
    let retries = 0;
    const timer = setInterval(() => {
      retries++;
      const needWand = state.store.buttons.wand && !DOC.getElementById(WAND_BTN_ID);
      const needExt = state.store.buttons.extension && !DOC.getElementById(EXT_PANEL_ID);
      const needFloat = state.store.buttons.floating && !DOC.getElementById(FLOAT_BTN_ID);
      if (needWand || needExt || needFloat) mountEntryButtons();
      if ((!needWand && !needExt && !needFloat) || retries >= 20) clearInterval(timer);
    }, 800);

    applyCustomFontAndCss();
    if (state.store.fontPreset === 'local') {
      loadLocalFontFromDb();
    } else {
      refreshSharedFontList();
    }

    const handleSharedFontSync = async (detail) => {
      if (detail && detail.source === PLUGIN_SOURCE_ID) return;
      await refreshSharedFontList();
      // 严禁在 detail.syncActive 为 falsy 时 fallback 读取 localStorage 残留的 active key
      if (state.store.syncSharedFont === true && detail && detail.syncActive === true) {
        if (detail.id === '') {
          state.store.fontPreset = 'default';
          state.store.localFontId = '';
          state.localFontObjectUrl = '';
          state.localFontLoadedId = '';
          saveStore();
          applyCustomFontAndCss();
        } else if (detail.id && state.sharedFonts.some((x) => x.id === detail.id)) {
          state.store.fontPreset = 'local';
          state.store.localFontId = detail.id;
          saveStore();
          await loadSharedFontById(detail.id);
        }
      }
      if (state.isOpen) renderModalContent(true);
    };
    const onSharedFontCustomEvent = (ev) => handleSharedFontSync(ev && ev.detail ? ev.detail : {});
    const onSharedFontStorageEvent = (ev) => {
      if (ev && ev.key === SHARED_FONT_ACTIVE_KEY && state.store.syncSharedFont === true) {
        const meta = readSharedActiveFontMeta();
        handleSharedFontSync({ syncActive: true, id: meta && meta.id ? meta.id : '' });
      }
    };
    WIN.addEventListener(SHARED_FONT_SYNC_EVENT, onSharedFontCustomEvent);
    WIN.addEventListener('storage', onSharedFontStorageEvent);

    const onSuiteSync = (ev) => {
      const d = ev && ev.detail ? ev.detail : {};
      if (d.source === SUITE_PLUGIN_ID) return;
      if (d.section === 'all') {
        reloadSelfFromLocalStorageAfterBundle();
        pullApisFromShared(false);
        if (state.isOpen) renderModalContent(true);
        return;
      }
      if (d.section === 'apis') pullApisFromShared(false);
      if (d.section === 'appearance') {
        pullAppearanceFromShared(false);
        const root = DOC.getElementById(ROOT_ID);
        if (root) applyGlassCustomStyle(root);
        else applyCustomFontAndCss();
      }
      if (d.section === 'banned') pullBannedFromShared();
      if (d.section === 'fab') {
        updateFloatingButton(false);
        syncSharedUfoFab();
        return;
      }
      if (d.section === 'ufo' || d.section === 'ufo-owner-released') {
        mountEntryButtons();
        syncSharedUfoFab();
        if (state.isOpen) renderModalContent(true);
        return;
      }
      if (state.isOpen) renderModalContent(true);
    };
    const onSuiteStorage = (ev) => {
      if (!ev || !ev.key) return;
      if (ev.key === SHARED_APIS_KEY) onSuiteSync({ detail: { source: '__storage__', section: 'apis' } });
      else if (ev.key === SHARED_APPEARANCE_KEY) onSuiteSync({ detail: { source: '__storage__', section: 'appearance' } });
      else if (ev.key === SHARED_BANNED_KEY) onSuiteSync({ detail: { source: '__storage__', section: 'banned' } });
      else if (ev.key === SHARED_FAB_SLOTS_KEY) updateFloatingButton(false);
      else if (ev.key === SHARED_UFO_KEY) onSuiteSync({ detail: { source: '__storage__', section: 'ufo' } });
      else if (ev.key === SHARED_SCENES_KEY) onSuiteSync({ detail: { source: '__storage__', section: 'scenes' } });
      else if (ev.key === SHARED_SNIPPETS_KEY) onSuiteSync({ detail: { source: '__storage__', section: 'snippets' } });
    };
    const onResize = () => updateFloatingButton(true);
    WIN.addEventListener(SHARED_SUITE_EVENT, onSuiteSync);
    WIN.addEventListener('storage', onSuiteStorage);
    WIN.addEventListener('resize', onResize);

    // 监听发消息事件（具名函数，便于热重载时完整解绑）
    let stEvSrc = null;
    let stSentEv = '';
    const onMessageSent = () => {
      captureLastChatSnapshotForLoadedPreset();
    };
    try {
      const ctx = getSTContext();
      stEvSrc = ctx?.eventSource || WIN.eventSource;
      const evTypes = ctx?.eventTypes || WIN.event_types || {};
      if (stEvSrc && typeof stEvSrc.on === 'function') {
        stSentEv = evTypes.MESSAGE_SENT || 'message_sent';
        stEvSrc.on(stSentEv, onMessageSent);
      }
    } catch {
      // ignore
    }

    const cleanupAll = () => {
      clearInterval(timer);
      clearTimeout(floatIdleTimer);
      clearTimeout(inlineSaveTimer);
      stopAiGeneration();
      unregisterFabSlot();
      WIN.removeEventListener(SHARED_FONT_SYNC_EVENT, onSharedFontCustomEvent);
      WIN.removeEventListener('storage', onSharedFontStorageEvent);
      WIN.removeEventListener(SHARED_SUITE_EVENT, onSuiteSync);
      WIN.removeEventListener('storage', onSuiteStorage);
      WIN.removeEventListener('resize', onResize);
      WIN.removeEventListener('beforeunload', cleanupAll);
      WIN.removeEventListener('pagehide', cleanupAll);
      if (stEvSrc && stSentEv) {
        try {
          if (typeof stEvSrc.off === 'function') stEvSrc.off(stSentEv, onMessageSent);
          else if (typeof stEvSrc.removeListener === 'function') stEvSrc.removeListener(stSentEv, onMessageSent);
        } catch {
          // ignore
        }
      }
      if (state.localFontObjectUrl) {
        try { (WIN.URL || URL).revokeObjectURL(state.localFontObjectUrl); } catch { /* ignore */ }
        state.localFontObjectUrl = '';
      }
      [ROOT_ID, FLOAT_BTN_ID, WAND_BTN_ID, EXT_PANEL_ID, 'nnpr-rotation-modal', 'nnpr-scene-mgr-modal'].forEach((id) => {
        try { DOC.getElementById(id)?.remove(); } catch { /* ignore */ }
      });
      const ufoFab = DOC.getElementById(SHARED_UFO_FAB_ID);
      if (ufoFab && (!ufoFab.dataset.owner || ufoFab.dataset.owner === UFO_OWNER_ID)) {
        try { ufoFab.remove(); } catch { /* ignore */ }
        try { DOC.getElementById(SHARED_UFO_PANEL_ID)?.remove(); } catch { /* ignore */ }
        closeSharedUfoMiniMenu();
        broadcastSuiteSync('ufo-owner-released');
      }
    };
    WIN.__NNPR_CLEANUP__ = cleanupAll;
    WIN.addEventListener('beforeunload', cleanupAll);
    WIN.addEventListener('pagehide', cleanupAll);

    // 对外暴露轻量联动桥
    WIN.__NNPR_OPEN__ = openModal;
    syncSharedUfoFab();
    WIN.__NNPR_BRIDGE__ = {
      version: VERSION,
      name: APP_NAME,
      open: (view = 'home') => openModal(view),
      openPreset: async (presetName, tab = 'subpresets') => {
        if (!presetName) {
          openModal('home');
          return;
        }
        openModal('home');
        await openPreset(presetName);
        if (['subpresets', 'prompts', 'regexes', 'replace', 'ai'].includes(tab)) {
          state.presetTab = tab;
          renderModalContent(false);
        }
      },
      getSceneOptions: () => {
        refreshPresetsLite();
        const subPresets = [];
        const rotationPools = [];
        const presetsMap = state.store.presets || {};
        for (const [pName, pd] of Object.entries(presetsMap)) {
          if (Array.isArray(pd?.subPresets)) {
            pd.subPresets.forEach((sp) => subPresets.push({ id: sp.id, name: sp.name, presetName: pName }));
          }
          if (Array.isArray(pd?.rotationPools)) {
            pd.rotationPools.forEach((rp) => rotationPools.push({ id: rp.id, name: rp.name, presetName: pName }));
          }
        }
        return { presets: state.allNames.slice(), subPresets, rotationPools };
      },
      applySceneBinding: async ({ presetName = '', subPresetId = '', rotationPoolId = '' } = {}) => {
        refreshPresetsLite();
        let targetPreset = presetName;
        if (!targetPreset && subPresetId) {
          for (const [pn, pd] of Object.entries(state.store.presets || {})) {
            if ((pd?.subPresets || []).some((s) => s.id === subPresetId)) { targetPreset = pn; break; }
          }
        }
        if (!targetPreset && rotationPoolId) {
          for (const [pn, pd] of Object.entries(state.store.presets || {})) {
            if ((pd?.rotationPools || []).some((r) => r.id === rotationPoolId)) { targetPreset = pn; break; }
          }
        }
        if (targetPreset && state.allNames.includes(targetPreset)) {
          if (targetPreset !== PR.getLoadedName() && typeof PR.loadPreset === 'function') {
            try { await PR.loadPreset(targetPreset); } catch { /* ignore */ }
          }
          await openPreset(targetPreset);
        }
        if (subPresetId && state.currentPreset) {
          const pd = getPresetStoreData(state.currentPreset);
          const sp = (pd.subPresets || []).find((s) => s.id === subPresetId);
          if (sp && typeof applySubPreset === 'function') await applySubPreset(sp.id);
        }
        if (rotationPoolId && state.currentPreset) {
          const pool = getRotationPools(state.currentPreset).find((r) => r.id === rotationPoolId);
          if (pool) {
            state.activeRotationPoolId = pool.id;
            await spinRotationPool(pool, 'random');
          }
        }
        return true;
      },
      captureChatStateSnapshot: async () => {
        refreshPresetsLite();
        const presetName = PR.getLoadedName() || state.currentPreset || '';
        const list = presetName ? await PR.getPrompts(presetName) : [];
        const enabled = list.filter((p) => p && p.enabled);
        const pools = presetName ? getRotationPools(presetName) : [];
        const validPoolId = pools.some((pl) => pl.id === state.activeRotationPoolId) ? state.activeRotationPoolId : '';
        return {
          presetName,
          enabledIds: enabled.map((p) => getPromptId(p)),
          enabledNames: enabled.map((p) => String(p.name || getPromptId(p))),
          rotationPoolId: validPoolId,
          total: list.length,
          capturedAt: Date.now(),
        };
      },
      applyChatStateSnapshot: async (snap = {}) => {
        if (!snap || typeof snap !== 'object') return { presetName: '', changedCount: 0 };
        refreshPresetsLite();
        const targetPreset = String(snap.presetName || PR.getLoadedName() || state.currentPreset || '').trim();
        if (!targetPreset) return { presetName: '', changedCount: 0 };
        if (state.allNames.length > 0 && !state.allNames.includes(targetPreset)) {
          return { presetName: targetPreset, changedCount: 0, missingPreset: true };
        }
        if (targetPreset !== PR.getLoadedName() && typeof PR.loadPreset === 'function') {
          try { await PR.loadPreset(targetPreset); } catch { /* ignore */ }
          refreshPresetsLite();
        }
        let changedCount = 0;
        if (Array.isArray(snap.enabledIds)) {
          const pData = getPresetStoreData(targetPreset);
          const lockedSet = new Set(pData.lockedIds || []);
          const onSet = new Set(snap.enabledIds.map(String));
          let finalList = [];
          await PR.updatePrompts(targetPreset, (list) => {
            const nextList = list.map((p) => {
              const pid = getPromptId(p);
              if (isProtectedPrompt(p) || lockedSet.has(pid)) return p;
              const nextOn = onSet.has(pid);
              if (Boolean(p.enabled) !== nextOn) {
                changedCount++;
                return { ...p, enabled: nextOn };
              }
              return p;
            });
            finalList = nextList;
            return nextList;
          });
          syncFolderMutedAfterBulkChange(pData, finalList);
        }
        if (snap.rotationPoolId) {
          const pools = getRotationPools(targetPreset);
          if (pools.some((pl) => pl.id === String(snap.rotationPoolId))) {
            state.activeRotationPoolId = String(snap.rotationPoolId);
          }
        }
        if (state.isOpen) {
          if (state.currentPreset === targetPreset) await refreshCurrentPreset(true);
          else renderModalContent(true);
        }
        return { presetName: targetPreset, changedCount };
      },
      refresh: () => {
        refreshPresetsLite();
        if (state.isOpen) {
          if (state.view === 'preset' && state.currentPreset) refreshCurrentPreset(true);
          else renderModalContent(true);
        }
      },
    };
  }

  init();
})();