import { ReignInfo } from '../types/history';

interface ReignSegment {
  fromYear: number;
  toYear: number;
  dynasty: string;
  ruler: string;
  eraName: string;
  /** Optional explicit start year for 1-based ordinal (e.g. "元年", "二年") */
  eraStartYear?: number;
  secondaryText?: string;
}

const REIGN_SEGMENTS: ReignSegment[] = [
  // Prehistory & Three Dynasties
  { fromYear: -3000, toYear: -2071, dynasty: '史前多元文明', ruler: '仰韶·良渚·红山·陶寺', eraName: '万邦林立时代' },
  { fromYear: -2070, toYear: -1950, dynasty: '夏朝', ruler: '夏禹·启', eraName: '夏初建制' },
  { fromYear: -1949, toYear: -1720, dynasty: '夏朝', ruler: '少康中兴至孔甲', eraName: '二里头礼制期' },
  { fromYear: -1719, toYear: -1601, dynasty: '夏朝', ruler: '夏桀', eraName: '夏末时期' },
  { fromYear: -1600, toYear: -1301, dynasty: '商朝', ruler: '成汤至盘庚前', eraName: '早商时期' },
  { fromYear: -1300, toYear: -1200, dynasty: '商朝', ruler: '盘庚·武丁', eraName: '殷墟盛世（甲骨纪事）' },
  { fromYear: -1199, toYear: -1047, dynasty: '商朝', ruler: '祖甲至帝辛（纣）', eraName: '晚商时期' },
  { fromYear: -1046, toYear: -1021, dynasty: '西周', ruler: '周武王·周成王', eraName: '牧野革商·成康初基' },
  { fromYear: -1020, toYear: -977, dynasty: '西周', ruler: '周康王·周昭王', eraName: '成康之治' },
  { fromYear: -976, toYear: -842, dynasty: '西周', ruler: '周穆王至周厉王', eraName: '西周中期' },
  { fromYear: -841, toYear: -828, dynasty: '西周', ruler: '周召共和', eraName: '共和行政', eraStartYear: -841 },
  { fromYear: -827, toYear: -782, dynasty: '西周', ruler: '周宣王', eraName: '宣王中兴', eraStartYear: -827 },
  { fromYear: -781, toYear: -771, dynasty: '西周', ruler: '周幽王', eraName: '西周晚期', eraStartYear: -781 },

  // Spring & Autumn + Warring States
  { fromYear: -770, toYear: -686, dynasty: '东周（春秋）', ruler: '周平王至周庄王', eraName: '东迁伊始·郑庄小霸' },
  { fromYear: -685, toYear: -643, dynasty: '东周（春秋）', ruler: '周僖王·齐桓公', eraName: '齐桓公称霸（尊王攘夷）' },
  { fromYear: -642, toYear: -591, dynasty: '东周（春秋）', ruler: '晋文公·楚庄王', eraName: '晋楚争霸时代' },
  { fromYear: -590, toYear: -476, dynasty: '东周（春秋）', ruler: '吴王阖闾·越王勾践', eraName: '吴越争霸·孔子礼乐' },
  { fromYear: -475, toYear: -362, dynasty: '东周（战国）', ruler: '魏文侯·韩赵魏三家分晋', eraName: '战国初期变法' },
  { fromYear: -361, toYear: -338, dynasty: '战国', ruler: '秦孝公（商鞅变法）', eraName: '七雄争锋' },
  { fromYear: -337, toYear: -257, dynasty: '战国', ruler: '秦惠文王至秦昭襄王', eraName: '合纵连横时代' },
  { fromYear: -256, toYear: -247, dynasty: '战国', ruler: '秦灭东周·秦庄襄王', eraName: '一统前夜' },
  { fromYear: -246, toYear: -222, dynasty: '战国（秦）', ruler: '秦王嬴政', eraName: '秦王政时期', eraStartYear: -246 },

  // Qin & Han
  { fromYear: -221, toYear: -210, dynasty: '秦朝', ruler: '秦始皇帝', eraName: '始皇时期', eraStartYear: -246 },
  { fromYear: -209, toYear: -207, dynasty: '秦朝', ruler: '秦二世胡亥', eraName: '二世时期', eraStartYear: -209 },
  { fromYear: -206, toYear: -203, dynasty: '秦末汉初', ruler: '西楚霸王项羽 · 汉王刘邦', eraName: '楚汉相争' },
  { fromYear: -202, toYear: -195, dynasty: '西汉', ruler: '汉高祖刘邦', eraName: '高祖时期', eraStartYear: -206 },
  { fromYear: -194, toYear: -180, dynasty: '西汉', ruler: '汉惠帝 · 吕后临朝', eraName: '汉初休养生息' },
  { fromYear: -179, toYear: -157, dynasty: '西汉', ruler: '汉文帝刘恒', eraName: '文景之治（前元/后元）' },
  { fromYear: -156, toYear: -141, dynasty: '西汉', ruler: '汉景帝刘启', eraName: '文景之治' },
  { fromYear: -140, toYear: -135, dynasty: '西汉', ruler: '汉武帝刘彻', eraName: '建元', eraStartYear: -140, secondaryText: '中国首个年号诞生' },
  { fromYear: -134, toYear: -129, dynasty: '西汉', ruler: '汉武帝刘彻', eraName: '元光', eraStartYear: -134 },
  { fromYear: -128, toYear: -123, dynasty: '西汉', ruler: '汉武帝刘彻', eraName: '元朔', eraStartYear: -128 },
  { fromYear: -122, toYear: -117, dynasty: '西汉', ruler: '汉武帝刘彻', eraName: '元狩', eraStartYear: -122 },
  { fromYear: -116, toYear: -111, dynasty: '西汉', ruler: '汉武帝刘彻', eraName: '元鼎', eraStartYear: -116 },
  { fromYear: -110, toYear: -105, dynasty: '西汉', ruler: '汉武帝刘彻', eraName: '元封', eraStartYear: -110 },
  { fromYear: -104, toYear: -101, dynasty: '西汉', ruler: '汉武帝刘彻', eraName: '太初', eraStartYear: -104 },
  { fromYear: -100, toYear: -87, dynasty: '西汉', ruler: '汉武帝刘彻', eraName: '天汉至后元' },
  { fromYear: -86, toYear: -74, dynasty: '西汉', ruler: '汉昭帝刘弗陵', eraName: '昭宣中兴序幕' },
  { fromYear: -73, toYear: -49, dynasty: '西汉', ruler: '汉宣帝刘询', eraName: '神爵·甘露（西域都护府）' },
  { fromYear: -48, toYear: 8, dynasty: '西汉', ruler: '汉元帝至孺子婴', eraName: '西汉晚期' },
  { fromYear: 9, toYear: 23, dynasty: '新朝', ruler: '王莽', eraName: '始建国·天凤·地皇' },
  { fromYear: 24, toYear: 24, dynasty: '更始政权', ruler: '更始帝刘玄', eraName: '更始', eraStartYear: 23 },
  { fromYear: 25, toYear: 55, dynasty: '东汉', ruler: '汉光武帝刘秀', eraName: '建武', eraStartYear: 25 },
  { fromYear: 56, toYear: 57, dynasty: '东汉', ruler: '汉光武帝刘秀', eraName: '建武中元', eraStartYear: 56 },
  { fromYear: 58, toYear: 75, dynasty: '东汉', ruler: '汉明帝刘庄', eraName: '永平', eraStartYear: 58 },
  { fromYear: 76, toYear: 88, dynasty: '东汉', ruler: '汉章帝刘炟', eraName: '建初·章和' },
  { fromYear: 89, toYear: 105, dynasty: '东汉', ruler: '汉和帝刘肇', eraName: '永元', eraStartYear: 89 },
  { fromYear: 106, toYear: 146, dynasty: '东汉', ruler: '汉安帝·汉顺帝', eraName: '东汉中期' },
  { fromYear: 147, toYear: 189, dynasty: '东汉', ruler: '汉桓帝·汉灵帝', eraName: '延熹·光和·中平' },
  { fromYear: 190, toYear: 219, dynasty: '东汉', ruler: '汉献帝刘协', eraName: '初平·建安', secondaryText: '群雄割据·赤壁之战' },

  // Three Kingdoms, Jin & Northern and Southern Dynasties
  { fromYear: 220, toYear: 226, dynasty: '曹魏 · 蜀汉 · 东吴', ruler: '魏文帝曹丕 · 汉昭烈帝刘备', eraName: '黄初 / 章武 · 黄武' },
  { fromYear: 227, toYear: 263, dynasty: '曹魏 · 蜀汉 · 东吴', ruler: '魏明帝 · 蜀后主 · 吴大帝', eraName: '太和至景元 / 建兴至炎兴' },
  { fromYear: 264, toYear: 265, dynasty: '曹魏 · 东吴', ruler: '魏元帝曹奂 · 吴末帝孙皓', eraName: '咸熙 / 甘露' },
  { fromYear: 266, toYear: 280, dynasty: '西晋 · 东吴', ruler: '晋武帝司马炎', eraName: '泰始·咸宁·太康', secondaryText: '280年晋平吴统一' },
  { fromYear: 281, toYear: 290, dynasty: '西晋', ruler: '晋武帝司马炎', eraName: '太康·太熙', eraStartYear: 280 },
  { fromYear: 291, toYear: 306, dynasty: '西晋', ruler: '晋惠帝司马衷', eraName: '永平·元康·光熙', secondaryText: '八王之乱' },
  { fromYear: 307, toYear: 316, dynasty: '西晋', ruler: '晋怀帝·晋愍帝', eraName: '永嘉·建兴' },
  { fromYear: 317, toYear: 350, dynasty: '东晋 · 后赵/前凉', ruler: '晋元帝司马睿 · 石勒', eraName: '建武·永和 / 太和', secondaryText: '五胡十六国前期' },
  { fromYear: 351, toYear: 385, dynasty: '东晋 · 前秦', ruler: '晋孝武帝 · 苻坚', eraName: '太元 / 建元', secondaryText: '383年淝水之战' },
  { fromYear: 386, toYear: 419, dynasty: '东晋 · 北魏/后秦', ruler: '晋安帝 · 道武帝拓跋珪', eraName: '隆安·义熙 / 天兴' },
  { fromYear: 420, toYear: 478, dynasty: '南朝宋 · 北魏', ruler: '宋武帝刘裕 · 魏太武帝', eraName: '永初·元嘉 / 太平真君' },
  { fromYear: 479, toYear: 501, dynasty: '南朝齐 · 北魏', ruler: '齐高帝 · 魏孝文帝', eraName: '建元 / 太和（汉化改革）' },
  { fromYear: 502, toYear: 533, dynasty: '南朝梁 · 北魏', ruler: '梁武帝萧衍 · 宣武帝', eraName: '天监·普通 / 景明' },
  { fromYear: 534, toYear: 556, dynasty: '南朝梁 · 西魏 · 东魏', ruler: '梁武帝 · 宇文泰 · 高欢', eraName: '大同 / 大统 / 武定' },
  { fromYear: 557, toYear: 580, dynasty: '南朝陈 · 北周 · 北齐', ruler: '陈宣帝 · 周武帝宇文邕', eraName: '太建 / 建德' },

  // Sui, Tang & Five Dynasties
  { fromYear: 581, toYear: 600, dynasty: '隋朝', ruler: '隋文帝杨坚', eraName: '开皇', eraStartYear: 581, secondaryText: '589年平陈统一' },
  { fromYear: 601, toYear: 604, dynasty: '隋朝', ruler: '隋文帝杨坚', eraName: '仁寿', eraStartYear: 601 },
  { fromYear: 605, toYear: 617, dynasty: '隋朝', ruler: '隋炀帝杨广', eraName: '大业', eraStartYear: 605, secondaryText: '贯通京杭大运河' },
  { fromYear: 618, toYear: 626, dynasty: '唐朝', ruler: '唐高祖李渊', eraName: '武德', eraStartYear: 618 },
  { fromYear: 627, toYear: 649, dynasty: '唐朝', ruler: '唐太宗李世民', eraName: '贞观', eraStartYear: 627 },
  { fromYear: 650, toYear: 683, dynasty: '唐朝', ruler: '唐高宗李治', eraName: '永徽·显庆·麟德·上元' },
  { fromYear: 684, toYear: 705, dynasty: '唐 / 武周', ruler: '武则天', eraName: '天授·万岁通天·神龙' },
  { fromYear: 706, toYear: 712, dynasty: '唐朝', ruler: '唐中宗·唐睿宗', eraName: '景龙·景云' },
  { fromYear: 713, toYear: 741, dynasty: '唐朝', ruler: '唐玄宗李隆基', eraName: '开元', eraStartYear: 713, secondaryText: '开元盛世' },
  { fromYear: 742, toYear: 755, dynasty: '唐朝', ruler: '唐玄宗李隆基', eraName: '天宝', eraStartYear: 742 },
  { fromYear: 756, toYear: 762, dynasty: '唐朝', ruler: '唐肃宗李亨', eraName: '至德·乾元·宝应', secondaryText: '安史之乱' },
  { fromYear: 763, toYear: 805, dynasty: '唐朝', ruler: '唐代宗·唐德宗', eraName: '大历·建中·贞元' },
  { fromYear: 806, toYear: 820, dynasty: '唐朝', ruler: '唐宪宗李纯', eraName: '元和', eraStartYear: 806, secondaryText: '元和中兴' },
  { fromYear: 821, toYear: 873, dynasty: '唐朝', ruler: '唐文宗·唐宣宗', eraName: '太和·大中·咸通' },
  { fromYear: 874, toYear: 907, dynasty: '唐朝', ruler: '唐僖宗·唐昭宗', eraName: '乾符·光化·天祐' },
  { fromYear: 907, toYear: 923, dynasty: '后梁 · 辽 · 南吴/吴越', ruler: '朱温 · 耶律阿保机', eraName: '开平·贞明 / 神册' },
  { fromYear: 924, toYear: 936, dynasty: '后唐 · 辽 · 南方诸国', ruler: '李存勖·李嗣源 · 耶律德光', eraName: '同光·天成 / 天显' },
  { fromYear: 937, toYear: 950, dynasty: '后晋/后汉 · 辽 · 南唐', ruler: '石敬瑭 · 李昪', eraName: '天福 / 会同 / 昇元' },
  { fromYear: 951, toYear: 959, dynasty: '后周 · 辽 · 南唐', ruler: '周世宗柴荣 · 李璟', eraName: '广顺·显德 / 应历' },

  // Song, Liao, Xia, Jin & Yuan
  { fromYear: 960, toYear: 975, dynasty: '北宋 · 辽 · 大理', ruler: '宋太祖赵匡胤 · 辽景宗', eraName: '建隆·开宝 / 保宁' },
  { fromYear: 976, toYear: 997, dynasty: '北宋 · 辽 · 大理', ruler: '宋太宗赵光义 · 辽圣宗', eraName: '太平兴国·至道 / 统和' },
  { fromYear: 998, toYear: 1022, dynasty: '北宋 · 辽 · 大理', ruler: '宋真宗赵恒 · 辽圣宗', eraName: '咸平·景德·大中祥符', secondaryText: '1005年澶渊之盟' },
  { fromYear: 1023, toYear: 1063, dynasty: '北宋 · 辽 · 西夏', ruler: '宋仁宗 · 李元昊', eraName: '庆历·嘉祐 / 广运·重熙' },
  { fromYear: 1064, toYear: 1085, dynasty: '北宋 · 辽 · 西夏', ruler: '宋神宗（王安石变法）', eraName: '熙宁·元丰 / 大康' },
  { fromYear: 1086, toYear: 1100, dynasty: '北宋 · 辽 · 西夏', ruler: '宋哲宗赵煦', eraName: '元祐·绍圣 / 寿昌' },
  { fromYear: 1101, toYear: 1126, dynasty: '北宋 · 辽/金 · 西夏', ruler: '宋徽宗 · 金太祖完颜阿骨打', eraName: '崇宁·宣和 / 天辅·天会' },
  { fromYear: 1127, toYear: 1162, dynasty: '南宋 · 金 · 西夏 · 西辽', ruler: '宋高宗赵构 · 金熙宗', eraName: '建炎·绍兴 / 天眷·皇统' },
  { fromYear: 1163, toYear: 1189, dynasty: '南宋 · 金 · 西夏', ruler: '宋孝宗赵昚 · 金世宗', eraName: '乾道·淳熙 / 大定' },
  { fromYear: 1190, toYear: 1224, dynasty: '南宋 · 金 · 大蒙古国', ruler: '宋宁宗 · 金章宗 · 成吉思汗', eraName: '庆元·嘉定 / 明昌·泰和' },
  { fromYear: 1225, toYear: 1260, dynasty: '南宋 · 蒙古汗国', ruler: '宋理宗 · 窝阔台·蒙哥', eraName: '绍定·宝祐' },
  { fromYear: 1260, toYear: 1270, dynasty: '南宋 · 蒙古/元', ruler: '宋度宗 · 忽必烈', eraName: '景定·咸淳 / 中统·至元' },
  { fromYear: 1271, toYear: 1294, dynasty: '元朝', ruler: '元世祖忽必烈', eraName: '至元', eraStartYear: 1264, secondaryText: '1279年统一全国' },
  { fromYear: 1295, toYear: 1307, dynasty: '元朝', ruler: '元成宗铁穆耳', eraName: '元贞·大德' },
  { fromYear: 1308, toYear: 1332, dynasty: '元朝', ruler: '元武宗至元文宗', eraName: '至大·延祐·天历' },
  { fromYear: 1333, toYear: 1368, dynasty: '元朝', ruler: '元顺帝妥懽贴睦尔', eraName: '至正', eraStartYear: 1341 },

  // Ming & Qing
  { fromYear: 1368, toYear: 1398, dynasty: '明朝', ruler: '明太祖朱元璋', eraName: '洪武', eraStartYear: 1368 },
  { fromYear: 1399, toYear: 1402, dynasty: '明朝', ruler: '明惠帝朱允炆', eraName: '建文', eraStartYear: 1399 },
  { fromYear: 1403, toYear: 1424, dynasty: '明朝', ruler: '明成祖朱棣', eraName: '永乐', eraStartYear: 1403, secondaryText: '郑和下西洋·永乐迁都' },
  { fromYear: 1425, toYear: 1435, dynasty: '明朝', ruler: '明仁宗·明宣宗', eraName: '洪熙·宣德', secondaryText: '仁宣之治' },
  { fromYear: 1436, toYear: 1449, dynasty: '明朝', ruler: '明英宗朱祁镇', eraName: '正统', eraStartYear: 1436 },
  { fromYear: 1450, toYear: 1464, dynasty: '明朝', ruler: '明景帝·明英宗', eraName: '景泰·天顺' },
  { fromYear: 1465, toYear: 1487, dynasty: '明朝', ruler: '明宪宗朱见深', eraName: '成化', eraStartYear: 1465 },
  { fromYear: 1488, toYear: 1505, dynasty: '明朝', ruler: '明孝宗朱祐樘', eraName: '弘治', eraStartYear: 1488, secondaryText: '弘治中兴' },
  { fromYear: 1506, toYear: 1521, dynasty: '明朝', ruler: '明武宗朱厚照', eraName: '正德', eraStartYear: 1506 },
  { fromYear: 1522, toYear: 1566, dynasty: '明朝', ruler: '明世宗朱厚熜', eraName: '嘉靖', eraStartYear: 1522 },
  { fromYear: 1567, toYear: 1572, dynasty: '明朝', ruler: '明穆宗朱载坕', eraName: '隆庆', eraStartYear: 1567 },
  { fromYear: 1573, toYear: 1620, dynasty: '明朝（·后金）', ruler: '明神宗朱翊钧 · 努尔哈赤', eraName: '万历', eraStartYear: 1573, secondaryText: '张居正改革' },
  { fromYear: 1621, toYear: 1627, dynasty: '明朝 · 后金', ruler: '明熹宗 · 努尔哈赤', eraName: '天启 / 天命' },
  { fromYear: 1628, toYear: 1644, dynasty: '明朝 · 清', ruler: '明思宗朱由检 · 皇太极', eraName: '崇祯 / 崇德' },
  { fromYear: 1644, toYear: 1661, dynasty: '清朝', ruler: '清世祖福临', eraName: '顺治', eraStartYear: 1644 },
  { fromYear: 1662, toYear: 1722, dynasty: '清朝', ruler: '清圣祖玄烨', eraName: '康熙', eraStartYear: 1662, secondaryText: '平三藩·收台湾·雅克萨签约' },
  { fromYear: 1723, toYear: 1735, dynasty: '清朝', ruler: '清世宗胤禛', eraName: '雍正', eraStartYear: 1723 },
  { fromYear: 1736, toYear: 1795, dynasty: '清朝', ruler: '清高宗弘历', eraName: '乾隆', eraStartYear: 1736, secondaryText: '清朝极盛疆域定型' },
  { fromYear: 1796, toYear: 1820, dynasty: '清朝', ruler: '清仁宗颙琰', eraName: '嘉庆', eraStartYear: 1796 },
  { fromYear: 1821, toYear: 1850, dynasty: '清朝', ruler: '清宣宗旻宁', eraName: '道光', eraStartYear: 1821 },
  { fromYear: 1851, toYear: 1861, dynasty: '清朝', ruler: '清文宗奕詝', eraName: '咸丰', eraStartYear: 1851 },
  { fromYear: 1862, toYear: 1874, dynasty: '清朝', ruler: '清穆宗载淳', eraName: '同治', eraStartYear: 1862 },
  { fromYear: 1875, toYear: 1908, dynasty: '清朝', ruler: '清德宗载湉', eraName: '光绪', eraStartYear: 1875 },
  { fromYear: 1909, toYear: 1911, dynasty: '清朝', ruler: '宣统帝溥仪', eraName: '宣统', eraStartYear: 1909 },

  // Modern China
  { fromYear: 1912, toYear: 1927, dynasty: '中华民国', ruler: '北洋政府时期', eraName: '民国元年–十六年', eraStartYear: 1912 },
  { fromYear: 1928, toYear: 1948, dynasty: '中华民国', ruler: '国民政府时期', eraName: '抗日战争与解放战争' },
  { fromYear: 1949, toYear: 2026, dynasty: '中华人民共和国', ruler: '现代中国', eraName: '新中国至今' },
];

function toChineseOrdinal(n: number): string {
  if (n <= 1) return '元年';
  if (n <= 10) {
    const digits = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
    return `${digits[n]}年`;
  }
  if (n < 20) {
    const digits = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
    return `十${digits[n - 10]}年`;
  }
  if (n < 100) {
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    const digits = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
    return `${digits[tens]}十${ones === 0 ? '' : digits[ones]}年`;
  }
  return `${n}年`;
}

export function getReignInfo(year: number): ReignInfo {
  const y = Math.round(year);
  let matched: ReignSegment | undefined;
  for (const seg of REIGN_SEGMENTS) {
    if (y >= seg.fromYear && y <= seg.toYear) {
      matched = seg;
      break;
    }
  }
  if (!matched) {
    matched = y < -3000 ? REIGN_SEGMENTS[0] : REIGN_SEGMENTS[REIGN_SEGMENTS.length - 1];
  }

  let eraLabel = matched.eraName;
  if (matched.eraStartYear !== undefined && !matched.eraName.includes('·') && !matched.eraName.includes('–')) {
    const offset = y - matched.eraStartYear + 1;
    if (offset >= 1 && offset <= 65) {
      eraLabel = `${matched.eraName}${toChineseOrdinal(offset)}`;
    }
  }

  const displayText = `${matched.dynasty} · ${matched.ruler} · ${eraLabel}`;
  return {
    year: y,
    dynasty: matched.dynasty,
    ruler: matched.ruler,
    eraName: eraLabel,
    displayText,
    secondaryText: matched.secondaryText,
  };
}
