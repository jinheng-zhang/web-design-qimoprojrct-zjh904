-- ============================================================
-- 有谱么 APP 一比一复刻 · 数据库导出
-- 姓名：张敬恒   学号：24001010904   课程：高级网页设计 I
-- 导出时间：2026-12-11 07:34:08
-- 说明：先执行 database.md 中的建库语句，再执行本文件即可完整重建
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- 表 zjh_user
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `zjh_user`;
CREATE TABLE `zjh_user` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  `account` varchar(60) NOT NULL COMMENT '登录账号（手机号/邮箱）',
  `password_hash` varchar(200) NOT NULL DEFAULT '' COMMENT 'scrypt 加盐哈希',
  `nickname` varchar(60) NOT NULL DEFAULT '' COMMENT '昵称',
  `avatar` varchar(200) NOT NULL DEFAULT 'assets/images/avatar-6.svg' COMMENT '头像',
  `instrument` varchar(40) NOT NULL DEFAULT '木吉他' COMMENT '主修乐器',
  `minutes` int NOT NULL DEFAULT '0' COMMENT '累计练琴分钟',
  `role` varchar(20) NOT NULL DEFAULT 'user' COMMENT 'user / admin',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '1 正常 / 0 禁用',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  `location` varchar(60) NOT NULL DEFAULT '地球' COMMENT '所在地',
  `gender` varchar(10) NOT NULL DEFAULT '保密' COMMENT '性别',
  `bio` varchar(200) NOT NULL DEFAULT '' COMMENT '个人简介',
  `wechat_openid` varchar(80) NOT NULL DEFAULT '' COMMENT '微信 openid',
  `last_login_at` datetime DEFAULT NULL COMMENT '最近登录时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_account` (`account`),
  KEY `idx_user_role` (`role`)
) ENGINE=InnoDB AUTO_INCREMENT=233 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';

INSERT INTO `zjh_user` (`id`, `account`, `password_hash`, `nickname`, `avatar`, `instrument`, `minutes`, `role`, `status`, `created_at`, `location`, `gender`, `bio`, `wechat_openid`, `last_login_at`) VALUES (147, 'practice_01', '', '吉他小狂人', 'assets/images/avatar-1.svg', '木吉他', 3280, 'user', 1, '2026-12-09 06:01:06', '地球', '保密', '', '', NULL);
INSERT INTO `zjh_user` (`id`, `account`, `password_hash`, `nickname`, `avatar`, `instrument`, `minutes`, `role`, `status`, `created_at`, `location`, `gender`, `bio`, `wechat_openid`, `last_login_at`) VALUES (148, 'practice_02', '', '尤克里里阿姨', 'assets/images/avatar-2.svg', '尤克里里', 2960, 'user', 1, '2026-12-08 06:01:06', '地球', '保密', '', '', NULL);
INSERT INTO `zjh_user` (`id`, `account`, `password_hash`, `nickname`, `avatar`, `instrument`, `minutes`, `role`, `status`, `created_at`, `location`, `gender`, `bio`, `wechat_openid`, `last_login_at`) VALUES (149, 'practice_03', '', '夜练琴', 'assets/images/avatar-3.svg', '电吉他', 2740, 'user', 1, '2026-12-07 06:01:06', '地球', '保密', '', '', NULL);
INSERT INTO `zjh_user` (`id`, `account`, `password_hash`, `nickname`, `avatar`, `instrument`, `minutes`, `role`, `status`, `created_at`, `location`, `gender`, `bio`, `wechat_openid`, `last_login_at`) VALUES (150, 'practice_04', '', '南山南的风', 'assets/images/avatar-4.svg', '木吉他', 2510, 'user', 1, '2026-12-06 06:01:06', '地球', '保密', '', '', NULL);
INSERT INTO `zjh_user` (`id`, `account`, `password_hash`, `nickname`, `avatar`, `instrument`, `minutes`, `role`, `status`, `created_at`, `location`, `gender`, `bio`, `wechat_openid`, `last_login_at`) VALUES (151, 'practice_05', '', '张敬恒', 'assets/images/avatar-6.svg', '木吉他', 1260, 'user', 1, '2026-12-05 06:01:06', '地球', '保密', '', '', NULL);
INSERT INTO `zjh_user` (`id`, `account`, `password_hash`, `nickname`, `avatar`, `instrument`, `minutes`, `role`, `status`, `created_at`, `location`, `gender`, `bio`, `wechat_openid`, `last_login_at`) VALUES (152, 'practice_06', '', '一指流沙', 'assets/images/avatar-5.svg', '指弹', 1180, 'user', 1, '2026-12-04 06:01:06', '地球', '保密', '', '', NULL);
INSERT INTO `zjh_user` (`id`, `account`, `password_hash`, `nickname`, `avatar`, `instrument`, `minutes`, `role`, `status`, `created_at`, `location`, `gender`, `bio`, `wechat_openid`, `last_login_at`) VALUES (153, 'practice_07', '', '贝斯小红', 'assets/images/avatar-2.svg', '贝斯', 990, 'user', 1, '2026-12-03 06:01:06', '地球', '保密', '', '', NULL);
INSERT INTO `zjh_user` (`id`, `account`, `password_hash`, `nickname`, `avatar`, `instrument`, `minutes`, `role`, `status`, `created_at`, `location`, `gender`, `bio`, `wechat_openid`, `last_login_at`) VALUES (154, 'practice_08', '', '鼓点阿伟', 'assets/images/avatar-3.svg', '架子鼓', 870, 'user', 1, '2026-12-02 06:01:06', '地球', '保密', '', '', NULL);
INSERT INTO `zjh_user` (`id`, `account`, `password_hash`, `nickname`, `avatar`, `instrument`, `minutes`, `role`, `status`, `created_at`, `location`, `gender`, `bio`, `wechat_openid`, `last_login_at`) VALUES (155, 'admin', 'scrypt$50eba08e9454e46d8337132de1421591$e55d46543b4560de0184fb7e8f5295e229ae3ced7647383bb615b2442d107179', '有谱么管理员', 'assets/images/avatar-6.svg', '木吉他', 0, 'admin', 1, '2026-12-10 06:01:06', '地球', '保密', '', '', NULL);
INSERT INTO `zjh_user` (`id`, `account`, `password_hash`, `nickname`, `avatar`, `instrument`, `minutes`, `role`, `status`, `created_at`, `location`, `gender`, `bio`, `wechat_openid`, `last_login_at`) VALUES (156, '24001010904', 'scrypt$844ffde190996439f5c0f886217873ba$a528dcb13e279ca55e66acd71077dde8b98161bc701a416c725a81641c7b39ca', 'Hengx1ng', 'assets/images/avatar-6.svg', '木吉他', 1260, 'user', 1, '2026-12-07 06:01:06', '地球', '男', '每天练一点，慢慢来。', '', NULL);
INSERT INTO `zjh_user` (`id`, `account`, `password_hash`, `nickname`, `avatar`, `instrument`, `minutes`, `role`, `status`, `created_at`, `location`, `gender`, `bio`, `wechat_openid`, `last_login_at`) VALUES (202, 'wx_3d63e8ea', '', '恒星', 'assets/images/avatar-6.svg', '木吉他', 0, 'user', 1, '2026-12-10 08:14:24', '地球', '男', '', 'wx_demo_904', '2026-12-11 07:17:50');

-- ------------------------------------------------------------
-- 表 zjh_song
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `zjh_song`;
CREATE TABLE `zjh_song` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '曲谱主键',
  `name` varchar(120) NOT NULL COMMENT '曲名',
  `artist` varchar(80) NOT NULL DEFAULT '' COMMENT '歌手',
  `album` varchar(120) NOT NULL DEFAULT '' COMMENT '专辑',
  `types` varchar(120) NOT NULL DEFAULT '' COMMENT '曲谱类型，/ 分隔',
  `key_name` varchar(20) NOT NULL DEFAULT 'C' COMMENT '原调',
  `tempo` int NOT NULL DEFAULT '80' COMMENT '拍速 BPM',
  `views` int NOT NULL DEFAULT '0' COMMENT '浏览人次',
  `favors` int NOT NULL DEFAULT '0' COMMENT '收藏数',
  `difficulty` tinyint NOT NULL DEFAULT '1' COMMENT '难度 1-3',
  `cover` varchar(200) NOT NULL DEFAULT '' COMMENT '封面路径',
  `uploader` varchar(80) NOT NULL DEFAULT '' COMMENT '上传者',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '1 上架 / 0 下架',
  `payload` json DEFAULT NULL COMMENT '完整曲谱对象',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_song_name` (`name`),
  KEY `idx_song_artist` (`artist`),
  KEY `idx_song_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='曲谱表';

INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (1, '晴天', '周杰伦', '叶惠美', '吉他谱 / 弹唱', 'G', 70, 1286000, 23400, 2, 'assets/images/cover-1.svg', '谱友·老吉他', 1, '{"id":1,"key":"G","name":"晴天","rate":4.1,"album":"叶惠美","cover":"assets/images/cover-1.svg","tempo":70,"types":["吉他谱","弹唱"],"views":1286000,"artist":"周杰伦","favors":23400,"origKey":"G","singKey":"G","comments":5531,"sections":[{"name":"主歌 A","lines":[{"segments":[["Em","故事的小黄花"],["C",""],["G","从出生那年就飘着"],["D",""]]},{"segments":[["Em","童年的荡秋千"],["C",""],["G","随记忆一直晃到现在"],["D",""]]},{"segments":[["Em","Re So So Si Do Si La"],["C",""]]},{"segments":[["G","So La Si Si Si La So"],["D",""]]},{"segments":[["Em","吹着前奏望着天空"],["C",""],["G","我想起花瓣试着掉落"],["D",""]]}]},{"name":"主歌 B","lines":[{"segments":[["Em","为你翘课的那一天"],["C","花落的那一天"],["G","教室的那一间"],["D","我怎么看不见"]]},{"segments":[["Em","消失的下雨天"],["C","我好想再淋一遍"],["G","没想到失去的勇气"],["D","我还留着"]]}]},{"name":"副歌","lines":[{"segments":[["G","好想再问一遍"],["D","你会等待还是离开"],["Em",""],["C",""]]},{"segments":[["G","刮风这天"],["D","我试过握着你手"],["Em","但偏偏雨渐渐"],["C","大到我看你不见"]]}]},{"name":"副歌","lines":[{"segments":[["G","从前从前"],["D","有个人爱你很久"],["Em","但偏偏风渐渐"],["C","把距离吹得好远"]]}]}],"uploader":"谱友·老吉他","versions":["和弦谱","指弹谱"],"difficulty":2,"playability":96}', '2026-12-10 06:01:06', '2026-12-11 07:28:14');
INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (2, '平凡之路', '朴树', '猎户星座', '吉他谱 / 弹唱', 'C', 86, 986000, 19800, 2, 'assets/images/cover-2.svg', '谱友·松果', 1, '{"id":2,"key":"C","name":"平凡之路","rate":4.6,"album":"猎户星座","cover":"assets/images/cover-2.svg","tempo":86,"types":["吉他谱","弹唱"],"views":986000,"artist":"朴树","favors":19800,"comments":4287,"sections":[{"name":"前奏","lines":[{"segments":[["Am",""],["F",""],["C",""],["G",""],["Am",""],["F",""],["C",""],["G",""]]}]},{"name":"主歌","lines":[{"segments":[["Am","徘徊着的"],["F","在路上的"],["C","我们要走吗"],["G","Via Via"]]},{"segments":[["Am","易碎的"],["F","骄傲着"],["C","那也曾是我的模样"],["G","沸腾着的"]]}]},{"name":"副歌","lines":[{"segments":[["F","我曾经跨过山和大海"],["C","也穿过人山人海"],["G","我曾经拥有着一切"],["Am","转眼都飘散如烟"]]},{"segments":[["F","我曾经失落失望失掉所有方向"],["C","直到看见平凡"],["G","才是唯一的答案"]]}]}],"uploader":"谱友·松果","versions":["和弦谱"],"difficulty":2}', '2026-12-10 06:01:06', '2026-12-10 06:01:06');
INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (3, '光辉岁月', 'Beyond', '命运派对', '吉他谱 / 弹唱', 'C', 96, 1120000, 26100, 3, 'assets/images/cover-3.svg', '谱友·家驹永在', 1, '{"id":3,"key":"C","name":"光辉岁月","rate":4.9,"album":"命运派对","cover":"assets/images/cover-3.svg","tempo":96,"types":["吉他谱","弹唱"],"views":1120000,"artist":"Beyond","favors":26100,"comments":4960,"sections":[{"name":"前奏","lines":[{"segments":[["Am",""],["G",""],["F",""],["C",""],["Am",""],["G",""],["F",""],["G",""]]}]},{"name":"主歌","lines":[{"segments":[["Am","钟声响起"],["G","归家的讯号"],["F","在他生命里"],["C","仿佛带点唏嘘"]]},{"segments":[["Am","黑色肌肤"],["G","给他的意义"],["F","是一生奉献"],["C","肤色斗争中"]]}]},{"name":"副歌","lines":[{"segments":[["F","今天只有"],["C","残留的躯壳"],["G","迎接光辉岁月"],["Am","风雨中抱紧自由"]]},{"segments":[["F","一生经过"],["C","彷徨的挣扎"],["G","自信可改变未来"],["Am","问谁又能做到"]]}]}],"uploader":"谱友·家驹永在","versions":["和弦谱","双吉他谱"],"difficulty":3}', '2026-12-10 06:01:06', '2026-12-10 06:01:06');
INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (4, '成都', '赵雷', '无法长大', '吉他谱 / 弹唱', 'C', 68, 1580000, 41200, 1, 'assets/images/cover-4.svg', '谱友·小酒馆', 1, '{"id":4,"key":"C","name":"成都","rate":4.6,"album":"无法长大","cover":"assets/images/cover-4.svg","tempo":68,"types":["吉他谱","弹唱"],"views":1580000,"artist":"赵雷","favors":41200,"comments":7107,"sections":[{"name":"前奏","lines":[{"segments":[["C",""],["G",""],["Am",""],["Em",""],["F",""],["C",""],["F",""],["G",""]]}]},{"name":"主歌","lines":[{"segments":[["C","让我掉下眼泪的"],["G","不止昨夜的酒"],["Am","让我依依不舍的"],["Em","不止你的温柔"]]},{"segments":[["F","余路还要走多久"],["C","你攥着我的手"],["F","让我感到为难的"],["G","是挣扎的自由"]]}]},{"name":"副歌","lines":[{"segments":[["C","和我在成都的街头走一走"],["G","直到所有的灯都熄灭了"],["Am","也不停留"]]},{"segments":[["F","你会挽着我的衣袖"],["C","我会把手揣进裤兜"],["F","走到玉林路的尽头"],["G","坐在小酒馆的门口"]]}]}],"uploader":"谱友·小酒馆","versions":["和弦谱","简单版"],"difficulty":1}', '2026-12-10 06:01:06', '2026-12-10 06:01:06');
INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (5, '南山南', '马頔', '孤岛', '吉他谱 / 弹唱', 'F', 72, 872000, 15600, 3, 'assets/images/cover-5.svg', '谱友·麻油叶', 1, '{"id":5,"key":"F","name":"南山南","rate":4.7,"album":"孤岛","cover":"assets/images/cover-5.svg","tempo":72,"types":["吉他谱","弹唱"],"views":872000,"artist":"马頔","favors":15600,"comments":3744,"sections":[{"name":"前奏","lines":[{"segments":[["F",""],["C",""],["Dm",""],["Bb",""],["F",""],["C",""],["Dm",""],["Bb",""]]}]},{"name":"主歌","lines":[{"segments":[["F","你在南方的艳阳里"],["C","大雪纷飞"],["Dm","我在北方的寒夜里"],["Bb","四季如春"]]},{"segments":[["F","如果天黑之前来得及"],["C","我要忘了你的眼睛"],["Dm","穷极一生"],["Bb","做不完一场梦"]]}]},{"name":"副歌","lines":[{"segments":[["F","如果所有土地连在一起"],["C","走上一生"],["Dm","只为拥抱你"],["Bb","紧紧拥抱你"]]}]}],"uploader":"谱友·麻油叶","versions":["和弦谱"],"difficulty":3}', '2026-12-10 06:01:06', '2026-12-10 06:01:06');
INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (6, '安河桥', '宋冬野', '安和桥北', '吉他谱 / 指弹谱', 'G', 76, 645000, 12800, 3, 'assets/images/cover-6.svg', '谱友·麻油叶', 1, '{"id":6,"key":"G","name":"安河桥","rate":4.8,"album":"安和桥北","cover":"assets/images/cover-6.svg","tempo":76,"types":["吉他谱","指弹谱"],"views":645000,"artist":"宋冬野","favors":12800,"comments":2801,"sections":[{"name":"前奏","lines":[{"segments":[["G",""],["D",""],["Em",""],["C",""],["G",""],["D",""],["Em",""],["C",""]]}]},{"name":"主歌","lines":[{"segments":[["G","让我再看你一遍"],["D","从南到北"],["Em","像是被五环路"],["C","蒙住的双眼"]]},{"segments":[["G","请你再讲一遍"],["D","关于那天"],["Em","抱着盒子的姑娘"],["C","和擦汗的男人"]]}]},{"name":"副歌","lines":[{"segments":[["C","我知道"],["G","那些夏天"],["D","就像青春一样回不来"],["Em","代替梦想的也只能是勉为其难"]]},{"segments":[["C","我知道"],["G","这个世界"],["D","每天都有太多遗憾"],["Em","所以你好 再见"]]}]}],"uploader":"谱友·麻油叶","versions":["和弦谱","指弹谱"],"difficulty":3}', '2026-12-10 06:01:06', '2026-12-10 06:01:06');
INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (7, '理想', '赵雷', '吉姆餐厅', '吉他谱 / 弹唱', 'C', 84, 534000, 9700, 2, 'assets/images/cover-7.svg', '谱友·小赵', 1, '{"id":7,"key":"C","name":"理想","rate":4.7,"album":"吉姆餐厅","cover":"assets/images/cover-7.svg","tempo":84,"types":["吉他谱","弹唱"],"views":534000,"artist":"赵雷","favors":9700,"comments":2296,"sections":[{"name":"前奏","lines":[{"segments":[["C",""],["F",""],["Am",""],["G",""],["C",""],["F",""],["G",""],["G",""]]}]},{"name":"主歌","lines":[{"segments":[["C","一个人住在这城市"],["F","为了填饱肚子就已精疲力尽"],["Am","还谈什么理想"],["G","那是我们的美梦"]]},{"segments":[["C","一个人住在这城市"],["F","为了填饱肚子就已精疲力尽"],["Am","还谈什么理想"],["G","那是我们的美梦"]]}]},{"name":"副歌","lines":[{"segments":[["C","青春用力的挥霍"],["F","换来一辈子的沉默"],["Am","理想永远都年轻"],["G","你让我倔强的坚强"]]}]}],"uploader":"谱友·小赵","versions":["和弦谱"],"difficulty":2}', '2026-12-10 06:01:06', '2026-12-10 06:01:06');
INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (8, '董小姐', '宋冬野', '安和桥北', '吉他谱 / 弹唱', 'C', 80, 723000, 14300, 1, 'assets/images/cover-8.svg', '谱友·麻油叶', 1, '{"id":8,"key":"C","name":"董小姐","rate":4.6,"album":"安和桥北","cover":"assets/images/cover-8.svg","tempo":80,"types":["吉他谱","弹唱"],"views":723000,"artist":"宋冬野","favors":14300,"comments":3138,"sections":[{"name":"前奏","lines":[{"segments":[["C",""],["G",""],["Am",""],["Em",""],["F",""],["C",""],["F",""],["G",""]]}]},{"name":"主歌","lines":[{"segments":[["C","董小姐"],["G","你从没忘记你的微笑"],["Am","就算你和我一样"],["Em","渴望着衰老"]]},{"segments":[["C","董小姐"],["G","你嘴角向下的时候很美"],["Am","就像安和桥下"],["Em","清澈的水"]]}]},{"name":"副歌","lines":[{"segments":[["F","爱上一匹野马"],["C","可我的家里没有草原"],["F","这让我感到绝望"],["G","董小姐"]]}]}],"uploader":"谱友·麻油叶","versions":["和弦谱","简单版"],"difficulty":1}', '2026-12-10 06:01:06', '2026-12-10 06:01:06');
INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (9, '画', '赵雷', '无法长大', '吉他谱 / 弹唱', 'C', 76, 456000, 8900, 2, 'assets/images/cover-2.svg', '谱友·小赵', 1, '{"id":9,"key":"C","name":"画","rate":4.5,"album":"无法长大","cover":"assets/images/cover-2.svg","tempo":76,"types":["吉他谱","弹唱"],"views":456000,"artist":"赵雷","favors":8900,"comments":1976,"sections":[{"name":"前奏","lines":[{"segments":[["C",""],["Am",""],["F",""],["G",""],["C",""],["Am",""],["F",""],["G",""]]}]},{"name":"主歌","lines":[{"segments":[["C","为寂寞的夜空"],["Am","画上一个月亮"],["F","把我画在那月亮下面"],["G","歌唱"]]},{"segments":[["C","为冷清的房子"],["Am","画上一扇大窗"],["F","再画一个你"],["G","陪我歌唱"]]}]},{"name":"副歌","lines":[{"segments":[["C","画上有你能手触雨滴"],["Am","画上我能无需顾忌"],["F","画上那些劳动者的"],["G","空旷的田野里"]]}]}],"uploader":"谱友·小赵","versions":["和弦谱"],"difficulty":2}', '2026-12-10 06:01:06', '2026-12-10 06:01:06');
INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (10, '红色高跟鞋', '蔡健雅', '若你碰到他', '吉他谱 / 弹唱', 'C', 96, 689000, 13200, 2, 'assets/images/cover-5.svg', '谱友·Tanya', 1, '{"id":10,"key":"C","name":"红色高跟鞋","rate":4.6,"album":"若你碰到他","cover":"assets/images/cover-5.svg","tempo":96,"types":["吉他谱","弹唱"],"views":689000,"artist":"蔡健雅","favors":13200,"comments":2980,"sections":[{"name":"前奏","lines":[{"segments":[["C",""],["G",""],["Am",""],["Em",""],["F",""],["C",""],["F",""],["G",""]]}]},{"name":"主歌","lines":[{"segments":[["C","该怎么去形容"],["G","你最贴切"],["Am","拿什么跟你作比较"],["Em","才算特别"]]},{"segments":[["F","对你的感觉"],["C","强烈"],["F","却又不太了解"],["G","只凭直觉"]]}]},{"name":"副歌","lines":[{"segments":[["C","你像窝在被子里的舒服"],["G","却又像风捉摸不住"],["Am","像手腕上散发的"],["Em","香水味"]]}]}],"uploader":"谱友·Tanya","versions":["和弦谱"],"difficulty":2}', '2026-12-10 06:01:06', '2026-12-10 06:01:06');
INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (11, '海阔天空', 'Beyond', '乐与怒', '吉他谱 / 弹唱', 'F', 78, 1350000, 31500, 3, 'assets/images/cover-3.svg', '谱友·家驹永在', 1, '{"id":11,"key":"F","name":"海阔天空","rate":4.9,"album":"乐与怒","cover":"assets/images/cover-3.svg","tempo":78,"types":["吉他谱","弹唱"],"views":1350000,"artist":"Beyond","favors":31500,"comments":5980,"sections":[{"name":"前奏","lines":[{"segments":[["F",""],["G",""],["Am",""],["Am",""],["G",""],["F",""],["Em",""],["F",""]]}]},{"name":"主歌","lines":[{"segments":[["F","今天我"],["G","寒夜里看雪飘过"],["Am","怀着冷却了的心窝"],["Am","飘远方"]]},{"segments":[["F","风雨里"],["G","追赶"],["Am","雾里分不清影踪"],["Am","天空海阔你与我"]]}]},{"name":"副歌","lines":[{"segments":[["F","原谅我这一生不羁放纵爱自由"],["G","也会怕有一天会跌倒"],["Am","背弃了理想"],["Am","谁人都可以"]]},{"segments":[["F","哪会怕有一天只你共我"],["G",""],["Am",""],["Am",""]]}]}],"uploader":"谱友·家驹永在","versions":["和弦谱","双吉他谱"],"difficulty":3}', '2026-12-10 06:01:06', '2026-12-10 06:01:06');
INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (12, '斑马斑马', '宋冬野', '安和桥北', '吉他谱 / 弹唱', 'G', 72, 398000, 7600, 2, 'assets/images/cover-6.svg', '谱友·麻油叶', 1, '{"id":12,"key":"G","name":"斑马斑马","rate":4.8,"album":"安和桥北","cover":"assets/images/cover-6.svg","tempo":72,"types":["吉他谱","弹唱"],"views":398000,"artist":"宋冬野","favors":7600,"comments":1721,"sections":[{"name":"前奏","lines":[{"segments":[["G",""],["D",""],["Em",""],["C",""],["G",""],["D",""],["Em",""],["C",""]]}]},{"name":"主歌","lines":[{"segments":[["G","斑马斑马"],["D","你不要睡着啦"],["Em","再给我看看你"],["C","受伤的尾巴"]]},{"segments":[["G","斑马斑马"],["D","你睡吧睡吧"],["Em","我会吃掉"],["C","你的坏情绪"]]}]},{"name":"副歌","lines":[{"segments":[["C","我会变成"],["G","城市里的一盏灯"],["D","照亮你回家的路"],["Em","也温暖我"]]}]}],"uploader":"谱友·麻油叶","versions":["和弦谱"],"difficulty":2}', '2026-12-10 06:01:06', '2026-12-10 06:01:06');
INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (13, '淡想', '周童', '单曲', '吉他谱 / 弹唱', 'C', 78, 32000, 11, 2, 'assets/images/cover-4.svg', 'krimi', 1, '{"id":13,"key":"C","name":"淡想","rate":4.5,"album":"单曲","cover":"assets/images/cover-4.svg","tempo":78,"types":["吉他谱","弹唱"],"views":32000,"artist":"周童","favors":11,"comments":123,"sections":[{"name":"前奏","lines":[{"segments":[["C",""],["G",""],["Am",""],["Em",""],["F",""],["C",""],["F",""],["G",""]]}]},{"name":"主歌","lines":[{"segments":[["C","淡淡的想念"],["G","藏在心里面"],["Am","每当夜深人静"],["Em","就会浮现"]]},{"segments":[["F","你的笑脸"],["C","像月光皎洁"],["F","照亮我所有"],["G","漫长的夜"]]}]},{"name":"副歌","lines":[{"segments":[["C","淡想是风中的"],["G","一首诗篇"],["Am","写给远方的你"],["Em","也写给从前"]]}]}],"uploader":"krimi","versions":["和弦谱"],"difficulty":2,"scoreVersions":[{"type":"和弦谱·C调·简化版","avatar":"assets/images/avatar-4.svg","favors":6,"uploader":"krimi"},{"type":"和弦谱·C调","avatar":"assets/images/avatar-5.svg","favors":4,"uploader":"大怪"},{"type":"和弦谱","avatar":"assets/images/avatar-6.svg","favors":1,"uploader":"我"}]}', '2026-12-10 06:01:06', '2026-12-10 06:01:06');
INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (14, '读心术', '卓文萱', '幸福氧气', '吉他谱 / 弹唱', 'C', 92, 156000, 8000, 2, 'assets/images/cover-5.svg', '埋酱-3-', 1, '{"id":14,"key":"C","name":"读心术","rate":4.6,"album":"幸福氧气","cover":"assets/images/cover-5.svg","tempo":92,"types":["吉他谱","弹唱"],"views":156000,"artist":"卓文萱","favors":8000,"comments":800,"sections":[{"name":"前奏","lines":[{"segments":[["C",""],["G",""],["Am",""],["Em",""],["F",""],["C",""],["F",""],["G",""]]}]},{"name":"主歌","lines":[{"segments":[["C","猜不透你的心"],["G","像读一本书"],["Am","每一页都写着"],["Em","无声的密语"]]},{"segments":[["F","我会不会读心术"],["C","能看穿你眼里的"],["F","那些犹豫和"],["G","淡淡的愁"]]}]},{"name":"副歌","lines":[{"segments":[["C","读心术读不出"],["G","你的真感情"],["Am","也许爱本来就是"],["Em","最难解的谜"]]}]}],"uploader":"埋酱-3-","versions":["和弦谱"],"difficulty":2,"scoreVersions":[{"type":"弹唱谱·C调","avatar":"assets/images/avatar-3.svg","favors":2000,"uploader":"埋酱-3-"},{"type":"和弦谱·C调","avatar":"assets/images/avatar-2.svg","favors":2000,"uploader":"陌上云鹤."},{"type":"和弦谱","avatar":"assets/images/avatar-1.svg","favors":4000,"uploader":"妶"}]}', '2026-12-10 06:01:06', '2026-12-10 06:01:06');
INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (15, '情歌', '梁静茹', '静茹&情歌', '吉他谱 / 弹唱', 'C', 68, 268000, 26000, 1, 'assets/images/cover-8.svg', '浪淘沙', 1, '{"id":15,"key":"C","name":"情歌","rate":4.5,"album":"静茹&情歌","cover":"assets/images/cover-8.svg","tempo":68,"types":["吉他谱","弹唱"],"views":268000,"artist":"梁静茹","favors":26000,"comments":1681,"sections":[{"name":"前奏","lines":[{"segments":[["C",""],["G",""],["Am",""],["Em",""],["F",""],["C",""],["F",""],["G",""]]}]},{"name":"主歌","lines":[{"segments":[["C","唱一首情歌"],["G","送给曾经的我们"],["Am","旋律里藏着"],["Em","年少的单纯"]]},{"segments":[["F","时光像一首"],["C","唱不完的歌"],["F","副歌响起时"],["G","泪已湿了枕"]]}]},{"name":"副歌","lines":[{"segments":[["C","情歌还在唱"],["G","我们已散场"],["Am","谢谢你给过"],["Em","最美的时光"]]}]}],"uploader":"浪淘沙","versions":["和弦谱","指弹谱"],"difficulty":1,"scoreVersions":[{"rate":4.6,"type":"弹唱谱·C调","avatar":"assets/images/avatar-1.svg","favors":20000,"uploader":"浪淘沙"},{"type":"和弦谱·C调","avatar":"assets/images/avatar-3.svg","favors":2000,"uploader":"crazy"},{"type":"指弹谱","avatar":"assets/images/avatar-5.svg","favors":4000,"uploader":"弹"}]}', '2026-12-10 06:01:06', '2026-12-10 06:01:06');
INSERT INTO `zjh_song` (`id`, `name`, `artist`, `album`, `types`, `key_name`, `tempo`, `views`, `favors`, `difficulty`, `cover`, `uploader`, `status`, `payload`, `created_at`, `updated_at`) VALUES (16, '鼓楼', '赵雷', '无法长大', '吉他谱 / 弹唱', 'G', 76, 423000, 15600, 2, 'assets/images/cover-7.svg', '爱尔兰的大天狗', 1, '{"id":16,"key":"G","name":"鼓楼","rate":4.8,"album":"无法长大","cover":"assets/images/cover-7.svg","tempo":76,"types":["吉他谱","弹唱"],"views":423000,"artist":"赵雷","favors":15600,"comments":2017,"sections":[{"name":"前奏","lines":[{"segments":[["G",""],["D",""],["Em",""],["C",""],["G",""],["D",""],["Em",""],["C",""]]}]},{"name":"主歌","lines":[{"segments":[["G","我走在鼓楼下面"],["D","人来人往的路上"],["Em","抬头看见钟楼"],["C","在夜色中央"]]},{"segments":[["G","咖啡馆的灯光"],["D","温暖得像故乡"],["Em","而我只是一个"],["C","过客而已"]]}]},{"name":"副歌","lines":[{"segments":[["C","鼓楼鼓楼"],["G","你在想着什么"],["D","路过的岁月"],["Em","都变成了歌"]]}]}],"uploader":"爱尔兰的大天狗","versions":["和弦谱"],"difficulty":2}', '2026-12-10 06:01:06', '2026-12-10 06:01:06');

-- ------------------------------------------------------------
-- 表 zjh_content_block
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `zjh_content_block`;
CREATE TABLE `zjh_content_block` (
  `block_key` varchar(40) NOT NULL COMMENT '块标识，如 categories',
  `payload` json NOT NULL COMMENT '整块 JSON 数据',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`block_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='内容块表';

INSERT INTO `zjh_content_block` (`block_key`, `payload`, `updated_at`) VALUES ('artists', '{"groups":[{"key":"artist","name":"艺人"},{"key":"hot","name":"热门"},{"key":"rookie","name":"新手"},{"key":"finger","name":"指弹"},{"key":"classic","name":"古典"},{"key":"guofeng","name":"古风"}],"artists":[{"id":1,"icon":"zj-me","name":"周杰伦","tags":["artist","hot","classic"],"songCount":630,"scoreCount":4185},{"id":2,"icon":"zj-me","name":"陈奕迅","tags":["artist","hot"],"songCount":409,"scoreCount":1848},{"id":3,"icon":"zj-me","name":"林俊杰","tags":["artist","hot","classic"],"songCount":371,"scoreCount":1680},{"id":4,"icon":"zj-guitar","name":"BEYOND","tags":["artist","hot","finger"],"songCount":350,"scoreCount":1482},{"id":5,"icon":"zj-guitar","name":"赵雷","tags":["artist","hot","rookie","finger"],"songCount":170,"scoreCount":1462},{"id":6,"icon":"zj-guitar","name":"许巍","tags":["artist","rookie"],"songCount":160,"scoreCount":1075},{"id":7,"icon":"zj-me","name":"五月天","tags":["artist","hot"],"songCount":232,"scoreCount":1020},{"id":8,"icon":"zj-me","name":"梁静茹","tags":["artist"],"songCount":141,"scoreCount":595},{"id":9,"icon":"zj-me","name":"朴树","tags":["artist","rookie","finger"],"songCount":57,"scoreCount":224},{"id":10,"icon":"zj-me","name":"蔡健雅","tags":["artist","rookie"],"songCount":118,"scoreCount":452},{"id":11,"icon":"zj-guitar","name":"宋冬野","tags":["artist","rookie","finger"],"songCount":41,"scoreCount":138},{"id":12,"icon":"zj-guitar","name":"马頔","tags":["artist","rookie","finger"],"songCount":33,"scoreCount":96},{"id":13,"icon":"zj-me","name":"卓文萱","tags":["artist","classic"],"songCount":62,"scoreCount":173}]}', '2026-12-10 06:01:06');
INSERT INTO `zjh_content_block` (`block_key`, `payload`, `updated_at`) VALUES ('banners', '{"banners":[{"id":1,"link":"song.html?id=1","cover":"assets/images/cover-1.svg","theme":"red","title":"每日推荐 · 今天练这首","subtitle":"《晴天》智能曲谱 一键转调"},{"id":2,"link":"category.html?type=piano","cover":"assets/images/cover-3.svg","theme":"blue","title":"钢琴谱全新上线","subtitle":"五线谱 · 简谱 一网打尽"},{"id":3,"link":"community.html","cover":"assets/images/cover-4.svg","theme":"purple","title":"求谱社区 · 高手帮你做谱","subtitle":"有偿谱曲 快速接单"},{"id":4,"link":"pudou.html","cover":"assets/images/cover-7.svg","theme":"gold","title":"练琴打卡领谱豆","subtitle":"坚持每天练琴 兑换会员好礼"}]}', '2026-12-10 06:01:06');
INSERT INTO `zjh_content_block` (`block_key`, `payload`, `updated_at`) VALUES ('categories', '{"chords":[{"name":"C","fingering":"x32010"},{"name":"D","fingering":"xx0232"},{"name":"Dm","fingering":"xx0231"},{"name":"E","fingering":"022100"},{"name":"Em","fingering":"022000"},{"name":"F","fingering":"133211"},{"name":"Fmaj7","fingering":"xx3210"},{"name":"G","fingering":"320003"},{"name":"G7","fingering":"320001"},{"name":"A","fingering":"x02220"},{"name":"Am","fingering":"x02210"},{"name":"A7","fingering":"x02020"},{"name":"Bm","fingering":"x24432"},{"name":"B7","fingering":"x21202"},{"name":"C7","fingering":"x32310"},{"name":"D7","fingering":"xx0212"},{"name":"E7","fingering":"020100"}],"instruments":[{"id":"guitar","icon":"zj-guitar","name":"吉他谱","count":32600},{"id":"ukulele","icon":"zj-ukulele","name":"尤克里里谱","count":9800},{"id":"piano","icon":"zj-piano","name":"钢琴谱","count":7600},{"id":"simple","icon":"zj-note","name":"简谱","count":15200},{"id":"finger","icon":"zj-music","name":"指弹谱","count":5400},{"id":"sing","icon":"zj-headphone","name":"弹唱谱","count":28900},{"id":"bass","icon":"zj-chart","name":"贝斯谱","count":1200},{"id":"drum","icon":"zj-drum","name":"鼓谱","count":860},{"id":"folk","icon":"zj-star","name":"民乐谱","count":2300}]}', '2026-12-10 06:01:06');
INSERT INTO `zjh_content_block` (`block_key`, `payload`, `updated_at`) VALUES ('practice', '{"year":2026,"month":12,"ranking":[{"name":"戒烟","times":1,"artist":"李荣浩","minutes":20},{"name":"稻香","times":1,"artist":"周杰伦","minutes":8},{"name":"七里香","times":1,"artist":"周杰伦","minutes":7},{"name":"春风十里","times":1,"artist":"鹿先森乐队","minutes":4},{"name":"找自己","times":1,"artist":"陶喆","minutes":3}],"monthDays":3,"rankBoard":"-","monthLabel":"2026年12月","checkinDays":[2,4,6],"goalMinutes":10,"monthMinutes":105,"todayMinutes":0}', '2026-12-10 06:01:06');
INSERT INTO `zjh_content_block` (`block_key`, `payload`, `updated_at`) VALUES ('ranking', '{"hotSongs":[{"rank":1,"score":"128.6万","songId":4},{"rank":2,"score":"135万","songId":11},{"rank":3,"score":"112万","songId":3},{"rank":4,"score":"128.6万","songId":1},{"rank":5,"score":"72.3万","songId":8},{"rank":6,"score":"68.9万","songId":10},{"rank":7,"score":"98.6万","songId":2},{"rank":8,"score":"39.8万","songId":12}],"collectSongs":[{"rank":1,"score":"4.12万","songId":4},{"rank":2,"score":"3.15万","songId":11},{"rank":3,"score":"2.61万","songId":3},{"rank":4,"score":"2.34万","songId":1},{"rank":5,"score":"1.98万","songId":2},{"rank":6,"score":"1.43万","songId":8},{"rank":7,"score":"1.32万","songId":10},{"rank":8,"score":"1.28万","songId":6}],"practiceUsers":[{"name":"吉他小狂人","rank":1,"avatar":"assets/images/avatar-1.svg","minutes":3280,"instrument":"木吉他"},{"name":"尤克里里阿姨","rank":2,"avatar":"assets/images/avatar-2.svg","minutes":2960,"instrument":"尤克里里"},{"name":"夜练琴","rank":3,"avatar":"assets/images/avatar-3.svg","minutes":2740,"instrument":"电吉他"},{"name":"南山南的风","rank":4,"avatar":"assets/images/avatar-4.svg","minutes":2510,"instrument":"木吉他"},{"name":"张敬恒","rank":5,"avatar":"assets/images/avatar-6.svg","minutes":1260,"instrument":"木吉他"},{"name":"一指流沙","rank":6,"avatar":"assets/images/avatar-5.svg","minutes":1180,"instrument":"指弹"},{"name":"贝斯小红","rank":7,"avatar":"assets/images/avatar-2.svg","minutes":990,"instrument":"贝斯"},{"name":"鼓点阿伟","rank":8,"avatar":"assets/images/avatar-3.svg","minutes":870,"instrument":"架子鼓"}]}', '2026-12-10 06:01:06');
INSERT INTO `zjh_content_block` (`block_key`, `payload`, `updated_at`) VALUES ('songs_meta', '{"hotSearch":["晴天","平凡之路","光辉岁月","成都","南山南","安河桥","理想","董小姐","海阔天空","画","红色高跟鞋","斑马斑马"]}', '2026-12-10 06:01:06');
INSERT INTO `zjh_content_block` (`block_key`, `payload`, `updated_at`) VALUES ('user', '{"profile":{"bio":"","name":"Hengx1ng","beans":0,"level":"吉他熟手","puAge":"1.6年","avatar":"assets/images/avatar-6.svg","gender":"男","location":"地球","signature":"随身的曲谱书，随时开练","studentNo":"24001010904","instruments":["木吉他","尤克里里"],"totalMinutes":1260},"beansLog":[{"date":"12-06","action":"练琴 42 分钟","amount":42},{"date":"12-04","action":"练琴 28 分钟","amount":28},{"date":"12-02","action":"练琴 35 分钟","amount":35},{"date":"10-17","action":"每日签到","amount":5},{"date":"10-16","action":"分享曲谱","amount":10}],"practiceLog":[{"date":"12-06","songId":4,"minutes":42},{"date":"12-04","songId":7,"minutes":28},{"date":"12-02","songId":16,"minutes":35},{"date":"10-14","songId":6,"minutes":51},{"date":"10-13","songId":2,"minutes":22},{"date":"10-12","songId":8,"minutes":33},{"date":"10-11","songId":11,"minutes":19},{"date":"10-10","songId":9,"minutes":26}]}', '2026-12-10 06:01:06');

-- ------------------------------------------------------------
-- 表 zjh_post
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `zjh_post`;
CREATE TABLE `zjh_post` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '动态主键',
  `user_name` varchar(60) NOT NULL DEFAULT '' COMMENT '发布者昵称',
  `avatar` varchar(200) NOT NULL DEFAULT '' COMMENT '发布者头像',
  `topic` varchar(40) NOT NULL DEFAULT '' COMMENT '话题',
  `content` varchar(600) NOT NULL DEFAULT '' COMMENT '正文',
  `likes` int NOT NULL DEFAULT '0' COMMENT '点赞数',
  `comments` int NOT NULL DEFAULT '0' COMMENT '评论数',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '1 显示 / 0 隐藏',
  `pinned` tinyint NOT NULL DEFAULT '0' COMMENT '1 置顶',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间',
  `payload` json DEFAULT NULL COMMENT '完整动态对象（含评论列表）',
  PRIMARY KEY (`id`),
  KEY `idx_post_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='社区动态表';

INSERT INTO `zjh_post` (`id`, `user_name`, `avatar`, `topic`, `content`, `likes`, `comments`, `status`, `pinned`, `created_at`, `payload`) VALUES (1, '吉他小狂人', 'assets/images/avatar-1.svg', '求谱', '求一首《我记得》赵雷的和弦谱，最好是C调的，找了一圈都没找到合适的版本，哪位谱友有？', 46, 2, 1, 0, '2026-12-10 05:01:06', '{"id":1,"text":"求一首《我记得》赵雷的和弦谱，最好是C调的，找了一圈都没找到合适的版本，哪位谱友有？","time":"10分钟前","user":{"name":"吉他小狂人","avatar":"assets/images/avatar-1.svg"},"likes":46,"topic":"求谱","songId":null,"comments":[{"text":"我上周刚做了一个，今晚上传","user":"麻油叶"},{"text":"蹲一个，记得艾特我","user":"小赵本人"}]}');
INSERT INTO `zjh_post` (`id`, `user_name`, `avatar`, `topic`, `content`, `likes`, `comments`, `status`, `pinned`, `created_at`, `payload`) VALUES (2, '尤克里里阿姨', 'assets/images/avatar-2.svg', '打卡', '打卡第 128 天！今天练《成都》副歌部分，终于能把大横按按响了，开心～', 128, 1, 1, 0, '2026-12-10 04:01:06', '{"id":2,"text":"打卡第 128 天！今天练《成都》副歌部分，终于能把大横按按响了，开心～","time":"32分钟前","user":{"name":"尤克里里阿姨","avatar":"assets/images/avatar-2.svg"},"likes":128,"topic":"打卡","songId":4,"comments":[{"text":"阿姨太强了，向您学习","user":"夜练琴"}]}');
INSERT INTO `zjh_post` (`id`, `user_name`, `avatar`, `topic`, `content`, `likes`, `comments`, `status`, `pinned`, `created_at`, `payload`) VALUES (3, '夜练琴', 'assets/images/avatar-3.svg', '教程', '分享一个练换和弦的小技巧：先慢后快，用节拍器从 60 BPM 开始，每弹对 5 遍加 4 BPM，亲测有效！', 256, 3, 1, 0, '2026-12-10 03:01:06', '{"id":3,"text":"分享一个练换和弦的小技巧：先慢后快，用节拍器从 60 BPM 开始，每弹对 5 遍加 4 BPM，亲测有效！","time":"1小时前","user":{"name":"夜练琴","avatar":"assets/images/avatar-3.svg"},"likes":256,"topic":"教程","songId":null,"comments":[{"text":"马克，晚上就试","user":"一指流沙"},{"text":"节拍器已就位","user":"张敬恒"},{"text":"60起步太真实了","user":"鼓点阿伟"}]}');
INSERT INTO `zjh_post` (`id`, `user_name`, `avatar`, `topic`, `content`, `likes`, `comments`, `status`, `pinned`, `created_at`, `payload`) VALUES (4, '一指流沙', 'assets/images/avatar-5.svg', '翻唱', '用有谱么的《安河桥》指弹谱练了一周，今天录了个小片段，欢迎各位谱友指点～', 89, 1, 1, 0, '2026-12-10 02:01:06', '{"id":4,"text":"用有谱么的《安河桥》指弹谱练了一周，今天录了个小片段，欢迎各位谱友指点～","time":"2小时前","user":{"name":"一指流沙","avatar":"assets/images/avatar-5.svg"},"likes":89,"topic":"翻唱","songId":6,"comments":[{"text":"前奏太顶了！","user":"吉他小狂人"}]}');
INSERT INTO `zjh_post` (`id`, `user_name`, `avatar`, `topic`, `content`, `likes`, `comments`, `status`, `pinned`, `created_at`, `payload`) VALUES (5, '南山南的风', 'assets/images/avatar-4.svg', '求点评', '《平凡之路》转调成 G 调之后总感觉副歌差点意思，是变调夹夹二品好还是直接换 G 调和弦好？', 34, 2, 1, 0, '2026-12-10 01:01:06', '{"id":5,"text":"《平凡之路》转调成 G 调之后总感觉副歌差点意思，是变调夹夹二品好还是直接换 G 调和弦好？","time":"3小时前","user":{"name":"南山南的风","avatar":"assets/images/avatar-4.svg"},"likes":34,"topic":"求点评","songId":2,"comments":[{"text":"夹二品，保留 C 调和弦手型更轻松","user":"夜练琴"},{"text":"看嗓音，嗓子高就 G 调","user":"一指流沙"}]}');
INSERT INTO `zjh_post` (`id`, `user_name`, `avatar`, `topic`, `content`, `likes`, `comments`, `status`, `pinned`, `created_at`, `payload`) VALUES (6, '鼓点阿伟', 'assets/images/avatar-3.svg', '打卡', '鼓机节奏型「蹦擦擦」配《光辉岁月》简直绝了，自动滚屏一开，双手彻底解放。', 67, 0, 1, 0, '2026-12-10 00:01:06', '{"id":6,"text":"鼓机节奏型「蹦擦擦」配《光辉岁月》简直绝了，自动滚屏一开，双手彻底解放。","time":"5小时前","user":{"name":"鼓点阿伟","avatar":"assets/images/avatar-3.svg"},"likes":67,"topic":"打卡","songId":3,"comments":[]}');

-- ------------------------------------------------------------
-- 表 zjh_bean_log
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `zjh_bean_log`;
CREATE TABLE `zjh_bean_log` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '流水主键',
  `user_id` int NOT NULL DEFAULT '0' COMMENT '用户',
  `action` varchar(80) NOT NULL DEFAULT '' COMMENT '动作描述',
  `amount` int NOT NULL DEFAULT '0' COMMENT '变动数量，正为收入',
  `status` varchar(20) NOT NULL DEFAULT '已完成' COMMENT '状态',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发生时间',
  PRIMARY KEY (`id`),
  KEY `idx_bean_user` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=68 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='谱豆流水表';

INSERT INTO `zjh_bean_log` (`id`, `user_id`, `action`, `amount`, `status`, `created_at`) VALUES (57, 156, '练琴 42 分钟', 42, '已完成', '2026-12-10 06:01:06');
INSERT INTO `zjh_bean_log` (`id`, `user_id`, `action`, `amount`, `status`, `created_at`) VALUES (58, 156, '练琴 28 分钟', 28, '已完成', '2026-12-10 06:01:06');
INSERT INTO `zjh_bean_log` (`id`, `user_id`, `action`, `amount`, `status`, `created_at`) VALUES (59, 156, '练琴 35 分钟', 35, '已完成', '2026-12-10 06:01:06');
INSERT INTO `zjh_bean_log` (`id`, `user_id`, `action`, `amount`, `status`, `created_at`) VALUES (60, 156, '每日签到', 5, '已完成', '2026-12-10 06:01:06');
INSERT INTO `zjh_bean_log` (`id`, `user_id`, `action`, `amount`, `status`, `created_at`) VALUES (61, 156, '分享曲谱', 10, '已完成', '2026-12-10 06:01:06');
INSERT INTO `zjh_bean_log` (`id`, `user_id`, `action`, `amount`, `status`, `created_at`) VALUES (62, 156, '收藏曲谱', 2, '已完成', '2026-12-10 06:01:06');
INSERT INTO `zjh_bean_log` (`id`, `user_id`, `action`, `amount`, `status`, `created_at`) VALUES (63, 156, '发布动态', 3, '已完成', '2026-12-10 06:01:06');
INSERT INTO `zjh_bean_log` (`id`, `user_id`, `action`, `amount`, `status`, `created_at`) VALUES (64, 156, '连续签到 3 天', 8, '已完成', '2026-12-10 06:01:06');

-- ------------------------------------------------------------
-- 表 zjh_favorite
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `zjh_favorite`;
CREATE TABLE `zjh_favorite` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '收藏主键',
  `user_id` int NOT NULL COMMENT '用户',
  `song_id` int NOT NULL COMMENT '曲谱',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_fav_user_song` (`user_id`,`song_id`)
) ENGINE=InnoDB AUTO_INCREMENT=86 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='收藏表';

INSERT INTO `zjh_favorite` (`id`, `user_id`, `song_id`, `created_at`) VALUES (57, 156, 1, '2026-12-10 06:01:06');
INSERT INTO `zjh_favorite` (`id`, `user_id`, `song_id`, `created_at`) VALUES (58, 156, 4, '2026-12-10 06:01:06');
INSERT INTO `zjh_favorite` (`id`, `user_id`, `song_id`, `created_at`) VALUES (59, 156, 8, '2026-12-10 06:01:06');
INSERT INTO `zjh_favorite` (`id`, `user_id`, `song_id`, `created_at`) VALUES (60, 156, 11, '2026-12-10 06:01:06');

-- ------------------------------------------------------------
-- 表 zjh_auth_token
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `zjh_auth_token`;
CREATE TABLE `zjh_auth_token` (
  `token` char(64) NOT NULL COMMENT '随机令牌',
  `user_id` int NOT NULL COMMENT '所属用户',
  `expires_at` datetime NOT NULL COMMENT '过期时间',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '签发时间',
  PRIMARY KEY (`token`),
  KEY `idx_token_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='登录令牌表';

INSERT INTO `zjh_auth_token` (`token`, `user_id`, `expires_at`, `created_at`) VALUES ('080446591fa633308ebb62cc5e6a489d07051f4251db279eb2ad612d8708f7a1', 155, '2026-12-17 06:17:24', '2026-12-10 06:17:24');
INSERT INTO `zjh_auth_token` (`token`, `user_id`, `expires_at`, `created_at`) VALUES ('1247e8e79168a4e083459b60436efaff9643337ec2846dcbed0169bf4da7a337', 156, '2026-12-17 06:01:15', '2026-12-10 06:01:15');
INSERT INTO `zjh_auth_token` (`token`, `user_id`, `expires_at`, `created_at`) VALUES ('14bf888031f3d69bff096da22150a3859864941d5075da21359b062bfe3f2f60', 155, '2026-12-17 06:41:56', '2026-12-10 06:41:56');
INSERT INTO `zjh_auth_token` (`token`, `user_id`, `expires_at`, `created_at`) VALUES ('3ec8841376cd976c5994f3109f71528b39af8fd2385006bd7683b0a81d808412', 155, '2026-12-17 06:37:14', '2026-12-10 06:37:14');
INSERT INTO `zjh_auth_token` (`token`, `user_id`, `expires_at`, `created_at`) VALUES ('410ed0eeb08db01f7f1f5bced8ccd2e11f5b7f4d14c82b744f8131641785b46d', 155, '2026-12-17 06:36:42', '2026-12-10 06:36:42');
INSERT INTO `zjh_auth_token` (`token`, `user_id`, `expires_at`, `created_at`) VALUES ('58928e6e8477b69da716d1f7a57b160c994bebf7f97fee0c20b24e4b99436e9d', 156, '2026-12-16 06:01:06', '2026-12-10 04:01:06');
INSERT INTO `zjh_auth_token` (`token`, `user_id`, `expires_at`, `created_at`) VALUES ('6ac656df0702aff4b54f0153352f2de313cba92c5b3199c03f691567ef0c76af', 202, '2026-12-17 08:24:13', '2026-12-10 08:24:13');
INSERT INTO `zjh_auth_token` (`token`, `user_id`, `expires_at`, `created_at`) VALUES ('6db4214d8cff82bfaa380b5a48a79cf2aabdc7c4f92638e86894345543981f27', 155, '2026-12-17 08:13:14', '2026-12-10 08:13:14');
INSERT INTO `zjh_auth_token` (`token`, `user_id`, `expires_at`, `created_at`) VALUES ('acfce2db6fb55335b5cabf45e3e79bb8c78137ba5a5c28998db839e7342f366a', 155, '2026-12-17 06:14:21', '2026-12-10 06:14:21');
INSERT INTO `zjh_auth_token` (`token`, `user_id`, `expires_at`, `created_at`) VALUES ('cf47aed1cc54a1e1e34e1cf9238f7d297746839c7330c8d09e4eeba3705cb793', 155, '2026-12-17 06:37:25', '2026-12-10 06:37:25');
INSERT INTO `zjh_auth_token` (`token`, `user_id`, `expires_at`, `created_at`) VALUES ('db354b8575d889e012805018a5c6e601b356ee2f0d5d8e302323f5e47b6aa851', 155, '2026-12-18 06:10:32', '2026-12-11 06:10:32');
INSERT INTO `zjh_auth_token` (`token`, `user_id`, `expires_at`, `created_at`) VALUES ('e599b7b341c7683fe1f230ba6fc77847483d96c07f5a90860f84b15d93a08c2a', 155, '2026-12-17 06:36:49', '2026-12-10 06:36:49');
INSERT INTO `zjh_auth_token` (`token`, `user_id`, `expires_at`, `created_at`) VALUES ('e5a2fb906e97377fa4bff8f8205de43de31f5439beb64eae3fe9d7c3c4aa0eb2', 155, '2026-12-18 06:10:24', '2026-12-11 06:10:24');
INSERT INTO `zjh_auth_token` (`token`, `user_id`, `expires_at`, `created_at`) VALUES ('eeed1c9928d490f9605d6bdb4875d1d3cc6c570392cf5f2effba09104a3cf45e', 155, '2026-12-17 06:16:59', '2026-12-10 06:16:59');
INSERT INTO `zjh_auth_token` (`token`, `user_id`, `expires_at`, `created_at`) VALUES ('fa9b483ed60ddd132d5e0668a16e0448956ba6e9d4c1a9cd609b44105bdd1e93', 156, '2026-12-16 06:01:06', '2026-12-09 04:01:06');

-- ------------------------------------------------------------
-- 表 zjh_verify_code
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `zjh_verify_code`;
CREATE TABLE `zjh_verify_code` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '主键',
  `account` varchar(60) NOT NULL COMMENT '手机号或邮箱',
  `code` char(6) NOT NULL COMMENT '6 位数字验证码',
  `scene` varchar(20) NOT NULL DEFAULT 'login' COMMENT '场景：login / register',
  `expires_at` datetime NOT NULL COMMENT '过期时间',
  `used` tinyint NOT NULL DEFAULT '0' COMMENT '1 已使用',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发送时间',
  PRIMARY KEY (`id`),
  KEY `idx_code_account` (`account`,`scene`),
  KEY `idx_code_expire` (`expires_at`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='验证码表';

-- zjh_verify_code：暂无数据

-- ------------------------------------------------------------
-- 表 zjh_ai_session
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `zjh_ai_session`;
CREATE TABLE `zjh_ai_session` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '会话主键',
  `title` varchar(120) NOT NULL DEFAULT '新的对话' COMMENT '会话标题',
  `platform` varchar(40) NOT NULL DEFAULT 'siliconflow' COMMENT '使用的模型平台',
  `model` varchar(80) NOT NULL DEFAULT '' COMMENT '使用的模型名称',
  `scene` varchar(30) NOT NULL DEFAULT 'chat' COMMENT '场景：chat/rag/review',
  `message_count` int NOT NULL DEFAULT '0' COMMENT '消息条数',
  `round_count` int NOT NULL DEFAULT '0' COMMENT '对话轮数',
  `summary` text COMMENT '历史压缩摘要',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_session_updated` (`updated_at`)
) ENGINE=InnoDB AUTO_INCREMENT=53 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='AI 会话表';

INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (1, 'C 调音阶怎么按最省力', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 6, 3, '用户询问吉他的 C 调音阶指法，已说明从 6 弦 3 品开始。', '2026-12-03 02:10:43', '2026-12-03 02:15:55');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (2, '《晴天》副歌和弦走向', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'rag', 4, 2, '已从知识库检索到《晴天》副歌段落和弦为 Am-D-G-C。', '2026-12-03 02:10:43', '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (3, '指弹练习曲谱推荐', 'qiniu', 'qiniu/conatus-free', 'chat', 4, 2, NULL, '2026-12-03 02:10:43', '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (4, '变调夹夹到 3 品能弹哪些歌', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 8, 4, '用户询问变调夹 3 品的适用曲目，已给出民谣转调建议。', '2026-12-03 02:10:43', '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (5, '新手多久能弹完一首完整的歌', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 2, 1, NULL, '2026-12-03 02:10:43', '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (6, '尤克里里和弦只有四个键吗', 'qiniu', 'qiniu/conatus-free', 'chat', 2, 1, NULL, '2026-12-03 02:10:43', '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (7, '在线客服：营业时间与配送范围', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 6, 3, '客服人设：仅回答营业时间、配送范围、退换货三类问题。', '2026-12-03 02:10:43', '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (8, '曲谱评论情感批量分析', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'review', 0, 0, NULL, '2026-12-03 02:10:43', '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (17, '尤克里里C和弦怎么按？', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 2, 1, NULL, '2026-12-03 02:45:45', '2026-12-03 02:45:45');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (18, 'C和弦怎么按？', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 2, 1, NULL, '2026-12-03 02:46:00', '2026-12-03 02:46:00');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (19, '尤克里里C和弦怎么按？', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 2, 1, NULL, '2026-12-03 02:47:03', '2026-12-03 02:47:03');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (20, 'C 调音阶怎么按最省力', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 6, 3, '用户询问吉他的 C 调音阶指法，已说明从 6 弦 3 品开始。', '2026-12-07 10:05:19', '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (21, '《晴天》副歌和弦走向', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'rag', 4, 2, '已从知识库检索到《晴天》副歌段落和弦为 Am-D-G-C。', '2026-12-07 10:05:19', '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (22, '指弹练习曲谱推荐', 'qiniu', 'qiniu/conatus-free', 'chat', 4, 2, NULL, '2026-12-07 10:05:19', '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (23, '变调夹夹到 3 品能弹哪些歌', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 8, 4, '用户询问变调夹 3 品的适用曲目，已给出民谣转调建议。', '2026-12-07 10:05:19', '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (24, '新手多久能弹完一首完整的歌', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 2, 1, NULL, '2026-12-07 10:05:19', '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (25, '尤克里里和弦只有四个键吗', 'qiniu', 'qiniu/conatus-free', 'chat', 2, 1, NULL, '2026-12-07 10:05:19', '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (26, '在线客服：营业时间与配送范围', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 6, 3, '客服人设：仅回答营业时间、配送范围、退换货三类问题。', '2026-12-07 10:05:19', '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (27, '曲谱评论情感批量分析', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'review', 0, 0, NULL, '2026-12-07 10:05:19', '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (28, 'C 调音阶怎么按最省力', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 6, 3, '用户询问吉他的 C 调音阶指法，已说明从 6 弦 3 品开始。', '2026-12-07 10:19:24', '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (29, '《晴天》副歌和弦走向', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'rag', 4, 2, '已从知识库检索到《晴天》副歌段落和弦为 Am-D-G-C。', '2026-12-07 10:19:24', '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (30, '指弹练习曲谱推荐', 'qiniu', 'qiniu/conatus-free', 'chat', 4, 2, NULL, '2026-12-07 10:19:24', '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (31, '变调夹夹到 3 品能弹哪些歌', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 8, 4, '用户询问变调夹 3 品的适用曲目，已给出民谣转调建议。', '2026-12-07 10:19:24', '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (32, '新手多久能弹完一首完整的歌', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 2, 1, NULL, '2026-12-07 10:19:24', '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (33, '尤克里里和弦只有四个键吗', 'qiniu', 'qiniu/conatus-free', 'chat', 2, 1, NULL, '2026-12-07 10:19:24', '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (34, '在线客服：营业时间与配送范围', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 6, 3, '客服人设：仅回答营业时间、配送范围、退换货三类问题。', '2026-12-07 10:19:24', '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (35, '曲谱评论情感批量分析', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'review', 0, 0, NULL, '2026-12-07 10:19:24', '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (36, 'C 调音阶怎么按最省力', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 6, 3, '用户询问吉他的 C 调音阶指法，已说明从 6 弦 3 品开始。', '2026-12-10 05:52:17', '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (37, '《晴天》副歌和弦走向', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'rag', 4, 2, '已从知识库检索到《晴天》副歌段落和弦为 Am-D-G-C。', '2026-12-10 05:52:17', '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (38, '指弹练习曲谱推荐', 'qiniu', 'qiniu/conatus-free', 'chat', 4, 2, NULL, '2026-12-10 05:52:17', '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (39, '变调夹夹到 3 品能弹哪些歌', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 8, 4, '用户询问变调夹 3 品的适用曲目，已给出民谣转调建议。', '2026-12-10 05:52:17', '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (40, '新手多久能弹完一首完整的歌', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 2, 1, NULL, '2026-12-10 05:52:17', '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (41, '尤克里里和弦只有四个键吗', 'qiniu', 'qiniu/conatus-free', 'chat', 2, 1, NULL, '2026-12-10 05:52:17', '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (42, '在线客服：营业时间与配送范围', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 6, 3, '客服人设：仅回答营业时间、配送范围、退换货三类问题。', '2026-12-10 05:52:17', '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (43, '曲谱评论情感批量分析', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'review', 0, 0, NULL, '2026-12-10 05:52:17', '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (44, 'C 调音阶怎么按最省力', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 6, 3, '用户询问吉他的 C 调音阶指法，已说明从 6 弦 3 品开始。', '2026-12-10 05:52:45', '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (45, '《晴天》副歌和弦走向', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'rag', 4, 2, '已从知识库检索到《晴天》副歌段落和弦为 Am-D-G-C。', '2026-12-10 05:52:45', '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (46, '指弹练习曲谱推荐', 'qiniu', 'qiniu/conatus-free', 'chat', 4, 2, NULL, '2026-12-10 05:52:45', '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (47, '变调夹夹到 3 品能弹哪些歌', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 8, 4, '用户询问变调夹 3 品的适用曲目，已给出民谣转调建议。', '2026-12-10 05:52:45', '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (48, '新手多久能弹完一首完整的歌', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 2, 1, NULL, '2026-12-10 05:52:45', '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (49, '尤克里里和弦只有四个键吗', 'qiniu', 'qiniu/conatus-free', 'chat', 2, 1, NULL, '2026-12-10 05:52:45', '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (50, '在线客服：营业时间与配送范围', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 6, 3, '客服人设：仅回答营业时间、配送范围、退换货三类问题。', '2026-12-10 05:52:45', '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (51, '曲谱评论情感批量分析', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'review', 0, 0, NULL, '2026-12-10 05:52:45', '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_session` (`id`, `title`, `platform`, `model`, `scene`, `message_count`, `round_count`, `summary`, `created_at`, `updated_at`) VALUES (52, '用一句话介绍吉他 C 和弦的按法', 'siliconflow', 'deepseek-ai/DeepSeek-V4-Flash', 'chat', 2, 1, NULL, '2026-12-10 08:13:14', '2026-12-10 08:13:14');

-- ------------------------------------------------------------
-- 表 zjh_ai_message
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `zjh_ai_message`;
CREATE TABLE `zjh_ai_message` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '消息主键',
  `session_id` int NOT NULL COMMENT '所属会话 ID',
  `role` varchar(20) NOT NULL COMMENT '角色：user/assistant/system',
  `content` text NOT NULL COMMENT '消息正文',
  `tokens` int NOT NULL DEFAULT '0' COMMENT '估算 Token 数',
  `compressed` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否已被压缩进摘要：1 是',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_message_session` (`session_id`,`id`)
) ENGINE=InnoDB AUTO_INCREMENT=146 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='AI 消息表';

INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (1, 1, 'user', 'C 调音阶在吉他上怎么按？', 14, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (2, 1, 'assistant', 'C 大调音阶在吉他上从 6 弦 3 品开始，依次是 3-5-7-8-10-12-10-8。', 32, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (3, 1, 'user', '那我换成尤克里里呢？', 11, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (4, 1, 'assistant', '尤克里里是 GCEA 四弦，常用 C 调音阶是 0003 起步。', 26, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (5, 2, 'user', '《晴天》副歌用的是哪几个和弦？', 15, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (6, 2, 'assistant', '根据知识库，《晴天》副歌段落的核心和弦为 Am - D - G - C，转换自然，适合扫弦。', 38, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (7, 3, 'user', '推荐几首适合指弹入门的手指练习曲', 19, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (8, 3, 'assistant', '推荐《风之诗》《Tears in Heaven》片段入门，先练分解和弦。', 30, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (9, 4, 'user', '变调夹夹 3 品是不是所有歌都行', 17, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (10, 4, 'assistant', '不是。变调夹会整体升高音高，流行弹唱很适合，但指弹与古典不建议。', 32, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (11, 4, 'user', '那民谣呢', 5, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (12, 4, 'assistant', '民谣指弹同样慎用；如果是弹唱向的民谣则完全可以用。', 25, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (13, 5, 'user', '新手练多久能弹完一首歌', 12, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (14, 5, 'assistant', '以每天 30 分钟计，简单弹唱曲约 2 到 4 周可完整弹唱。', 27, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (15, 6, 'user', '尤克里里是不是只有四个和弦', 13, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (16, 6, 'assistant', '是四个弦，常用 C、Am、F、G 四个和弦即可弹唱大量流行歌。', 29, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (17, 7, 'user', '你们几点关门', 8, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (18, 7, 'assistant', '本店营业时间为每天 10:00 - 22:00，欢迎到店选购曲谱。', 27, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (19, 7, 'user', '能送到宿舍吗', 8, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (20, 7, 'assistant', '支持校内配送至宿舍楼，需要在结算页填写楼栋与房间号。', 30, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (21, 8, 'user', '谱速调快一点', 8, 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (54, 17, 'user', '尤克里里C和弦怎么按？', 10, 0, '2026-12-03 02:45:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (55, 17, 'assistant', '**尤克里里 C 和弦（C大调）**的按法很简单：\n\n- **按住**：用**无名指**按住**第1弦（最细的那根）**上的**第3品**。\n- **放开**：第2弦、第3弦、第4弦均为空弦，不需要按。\n\n**指法记忆**：从第4弦到第1弦的音分别是 G（空）、C（空）、E（空）、C（按住），弹出来是明亮通透的大三和弦。\n\n**练习提示**：如果你按不实，可以先单独反复拨响第1弦，确保音色清脆无杂音；再配合慢速琶音（4321）练习。如果之后要转换 Am 或 F 和弦，无名指可以整体做平移或替换，多练几组就能顺下来。具体的谱面细节，请以站内实际曲谱为准。', 198, 0, '2026-12-03 02:45:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (56, 18, 'user', 'C和弦怎么按？', 6, 0, '2026-12-03 02:46:00');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (57, 18, 'assistant', '**C大和弦（C Major）**是入门必会的开放和弦，指法如下（标准调弦）：\n\n1. **食指（1指）**：按住 **2弦1品**。\n2. **中指（2指）**：按住 **4弦2品**。\n3. **无名指（3指）**：按住 **5弦3品**。\n\n同时，**3弦（空弦）**、**1弦（空弦）**和**6弦（空弦）**是开放音，扫弦或分解时需保持自然震动。\n\n**按弦技巧**：手掌悬空，指腹垂直于指板，避免食指碰到1弦、无名指碰到4弦或6弦发出闷音。按好后轻扫一下6根弦，确认没有杂音即可。\n\n建议在「有谱么」内搜索“C和弦指法图”，对照站内动态演示图确认手型，具体按法细节请以站内曲谱标注为准。', 200, 0, '2026-12-03 02:46:00');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (58, 19, 'user', '尤克里里C和弦怎么按？', 10, 0, '2026-12-03 02:47:03');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (59, 19, 'assistant', '尤克里里C和弦非常基础，标准调音下按法很简单：用**无名指**按住**第1弦（最下方的A弦）第3品**，其余三根弦（G、C、E弦）全部弹空弦。指法图就是 **0003**。\n\n练习步骤：\n1. 无名指指尖立起，垂直按在第3品靠近品柱的位置（不要按在品丝正上方）。\n2. 其余手指放松，手掌悬空不碰琴颈背面。\n3. 右手拇指拨响四根弦，确保声音清晰无杂音。\n\n小提示：这组空弦音本身已包含C、E、G，加上高音C让声音更饱满。初学建议先单独按响无名指，再配合“下-下-上-上-下”的扫弦节奏练习。具体谱面细节请以站内实际曲谱为准。', 204, 0, '2026-12-03 02:47:03');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (60, 1, 'user', 'C 调音阶在吉他上怎么按？', 14, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (61, 1, 'assistant', 'C 大调音阶在吉他上从 6 弦 3 品开始，依次是 3-5-7-8-10-12-10-8。', 32, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (62, 1, 'user', '那我换成尤克里里呢？', 11, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (63, 1, 'assistant', '尤克里里是 GCEA 四弦，常用 C 调音阶是 0003 起步。', 26, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (64, 2, 'user', '《晴天》副歌用的是哪几个和弦？', 15, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (65, 2, 'assistant', '根据知识库，《晴天》副歌段落的核心和弦为 Am - D - G - C，转换自然，适合扫弦。', 38, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (66, 3, 'user', '推荐几首适合指弹入门的手指练习曲', 19, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (67, 3, 'assistant', '推荐《风之诗》《Tears in Heaven》片段入门，先练分解和弦。', 30, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (68, 4, 'user', '变调夹夹 3 品是不是所有歌都行', 17, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (69, 4, 'assistant', '不是。变调夹会整体升高音高，流行弹唱很适合，但指弹与古典不建议。', 32, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (70, 4, 'user', '那民谣呢', 5, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (71, 4, 'assistant', '民谣指弹同样慎用；如果是弹唱向的民谣则完全可以用。', 25, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (72, 5, 'user', '新手练多久能弹完一首歌', 12, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (73, 5, 'assistant', '以每天 30 分钟计，简单弹唱曲约 2 到 4 周可完整弹唱。', 27, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (74, 6, 'user', '尤克里里是不是只有四个和弦', 13, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (75, 6, 'assistant', '是四个弦，常用 C、Am、F、G 四个和弦即可弹唱大量流行歌。', 29, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (76, 7, 'user', '你们几点关门', 8, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (77, 7, 'assistant', '本店营业时间为每天 10:00 - 22:00，欢迎到店选购曲谱。', 27, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (78, 7, 'user', '能送到宿舍吗', 8, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (79, 7, 'assistant', '支持校内配送至宿舍楼，需要在结算页填写楼栋与房间号。', 30, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (80, 8, 'user', '谱速调快一点', 8, 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (81, 1, 'user', 'C 调音阶在吉他上怎么按？', 14, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (82, 1, 'assistant', 'C 大调音阶在吉他上从 6 弦 3 品开始，依次是 3-5-7-8-10-12-10-8。', 32, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (83, 1, 'user', '那我换成尤克里里呢？', 11, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (84, 1, 'assistant', '尤克里里是 GCEA 四弦，常用 C 调音阶是 0003 起步。', 26, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (85, 2, 'user', '《晴天》副歌用的是哪几个和弦？', 15, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (86, 2, 'assistant', '根据知识库，《晴天》副歌段落的核心和弦为 Am - D - G - C，转换自然，适合扫弦。', 38, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (87, 3, 'user', '推荐几首适合指弹入门的手指练习曲', 19, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (88, 3, 'assistant', '推荐《风之诗》《Tears in Heaven》片段入门，先练分解和弦。', 30, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (89, 4, 'user', '变调夹夹 3 品是不是所有歌都行', 17, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (90, 4, 'assistant', '不是。变调夹会整体升高音高，流行弹唱很适合，但指弹与古典不建议。', 32, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (91, 4, 'user', '那民谣呢', 5, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (92, 4, 'assistant', '民谣指弹同样慎用；如果是弹唱向的民谣则完全可以用。', 25, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (93, 5, 'user', '新手练多久能弹完一首歌', 12, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (94, 5, 'assistant', '以每天 30 分钟计，简单弹唱曲约 2 到 4 周可完整弹唱。', 27, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (95, 6, 'user', '尤克里里是不是只有四个和弦', 13, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (96, 6, 'assistant', '是四个弦，常用 C、Am、F、G 四个和弦即可弹唱大量流行歌。', 29, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (97, 7, 'user', '你们几点关门', 8, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (98, 7, 'assistant', '本店营业时间为每天 10:00 - 22:00，欢迎到店选购曲谱。', 27, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (99, 7, 'user', '能送到宿舍吗', 8, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (100, 7, 'assistant', '支持校内配送至宿舍楼，需要在结算页填写楼栋与房间号。', 30, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (101, 8, 'user', '谱速调快一点', 8, 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (102, 1, 'user', 'C 调音阶在吉他上怎么按？', 14, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (103, 1, 'assistant', 'C 大调音阶在吉他上从 6 弦 3 品开始，依次是 3-5-7-8-10-12-10-8。', 32, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (104, 1, 'user', '那我换成尤克里里呢？', 11, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (105, 1, 'assistant', '尤克里里是 GCEA 四弦，常用 C 调音阶是 0003 起步。', 26, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (106, 2, 'user', '《晴天》副歌用的是哪几个和弦？', 15, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (107, 2, 'assistant', '根据知识库，《晴天》副歌段落的核心和弦为 Am - D - G - C，转换自然，适合扫弦。', 38, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (108, 3, 'user', '推荐几首适合指弹入门的手指练习曲', 19, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (109, 3, 'assistant', '推荐《风之诗》《Tears in Heaven》片段入门，先练分解和弦。', 30, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (110, 4, 'user', '变调夹夹 3 品是不是所有歌都行', 17, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (111, 4, 'assistant', '不是。变调夹会整体升高音高，流行弹唱很适合，但指弹与古典不建议。', 32, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (112, 4, 'user', '那民谣呢', 5, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (113, 4, 'assistant', '民谣指弹同样慎用；如果是弹唱向的民谣则完全可以用。', 25, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (114, 5, 'user', '新手练多久能弹完一首歌', 12, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (115, 5, 'assistant', '以每天 30 分钟计，简单弹唱曲约 2 到 4 周可完整弹唱。', 27, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (116, 6, 'user', '尤克里里是不是只有四个和弦', 13, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (117, 6, 'assistant', '是四个弦，常用 C、Am、F、G 四个和弦即可弹唱大量流行歌。', 29, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (118, 7, 'user', '你们几点关门', 8, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (119, 7, 'assistant', '本店营业时间为每天 10:00 - 22:00，欢迎到店选购曲谱。', 27, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (120, 7, 'user', '能送到宿舍吗', 8, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (121, 7, 'assistant', '支持校内配送至宿舍楼，需要在结算页填写楼栋与房间号。', 30, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (122, 8, 'user', '谱速调快一点', 8, 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (123, 1, 'user', 'C 调音阶在吉他上怎么按？', 14, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (124, 1, 'assistant', 'C 大调音阶在吉他上从 6 弦 3 品开始，依次是 3-5-7-8-10-12-10-8。', 32, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (125, 1, 'user', '那我换成尤克里里呢？', 11, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (126, 1, 'assistant', '尤克里里是 GCEA 四弦，常用 C 调音阶是 0003 起步。', 26, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (127, 2, 'user', '《晴天》副歌用的是哪几个和弦？', 15, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (128, 2, 'assistant', '根据知识库，《晴天》副歌段落的核心和弦为 Am - D - G - C，转换自然，适合扫弦。', 38, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (129, 3, 'user', '推荐几首适合指弹入门的手指练习曲', 19, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (130, 3, 'assistant', '推荐《风之诗》《Tears in Heaven》片段入门，先练分解和弦。', 30, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (131, 4, 'user', '变调夹夹 3 品是不是所有歌都行', 17, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (132, 4, 'assistant', '不是。变调夹会整体升高音高，流行弹唱很适合，但指弹与古典不建议。', 32, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (133, 4, 'user', '那民谣呢', 5, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (134, 4, 'assistant', '民谣指弹同样慎用；如果是弹唱向的民谣则完全可以用。', 25, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (135, 5, 'user', '新手练多久能弹完一首歌', 12, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (136, 5, 'assistant', '以每天 30 分钟计，简单弹唱曲约 2 到 4 周可完整弹唱。', 27, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (137, 6, 'user', '尤克里里是不是只有四个和弦', 13, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (138, 6, 'assistant', '是四个弦，常用 C、Am、F、G 四个和弦即可弹唱大量流行歌。', 29, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (139, 7, 'user', '你们几点关门', 8, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (140, 7, 'assistant', '本店营业时间为每天 10:00 - 22:00，欢迎到店选购曲谱。', 27, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (141, 7, 'user', '能送到宿舍吗', 8, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (142, 7, 'assistant', '支持校内配送至宿舍楼，需要在结算页填写楼栋与房间号。', 30, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (143, 8, 'user', '谱速调快一点', 8, 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (144, 52, 'user', '用一句话介绍吉他 C 和弦的按法', 14, 0, '2026-12-10 08:13:14');
INSERT INTO `zjh_ai_message` (`id`, `session_id`, `role`, `content`, `tokens`, `compressed`, `created_at`) VALUES (145, 52, 'assistant', '**C 和弦**的标准按法是：**中指按 4 弦 2 品、无名指按 5 弦 3 品、食指按 2 弦 1 品**（六线谱指法：**X 3 2 0 1 0**，其中 6 弦不弹，1、3 弦为空弦）。', 53, 0, '2026-12-10 08:13:14');

-- ------------------------------------------------------------
-- 表 zjh_kb_document
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `zjh_kb_document`;
CREATE TABLE `zjh_kb_document` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '文档主键',
  `filename` varchar(180) NOT NULL COMMENT '原始文件名',
  `stored_name` varchar(180) NOT NULL DEFAULT '' COMMENT '服务器存储文件名',
  `filetype` varchar(20) NOT NULL DEFAULT 'txt' COMMENT '文件类型：txt/md/pdf',
  `filesize` int NOT NULL DEFAULT '0' COMMENT '文件字节数',
  `char_count` int NOT NULL DEFAULT '0' COMMENT '解析出的字符数',
  `chunk_count` int NOT NULL DEFAULT '0' COMMENT '切分出的分块数',
  `status` varchar(20) NOT NULL DEFAULT 'pending' COMMENT '状态：pending/parsing/ready/failed',
  `remark` varchar(255) NOT NULL DEFAULT '' COMMENT '备注',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间',
  PRIMARY KEY (`id`),
  KEY `idx_doc_created` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=44 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='知识库文档表';

INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (1, '有谱么曲谱库使用说明.txt', 'doc_1.txt', 'txt', 412, 412, 1, 'ready', '项目整体说明，演示用', '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (2, '吉他常用和弦速查表.txt', 'doc_2.txt', 'txt', 528, 528, 1, 'ready', 'C/G/D/A/E/Am 等基础和弦', '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (3, '指拨入门练习指南.txt', 'doc_3.txt', 'txt', 386, 386, 1, 'ready', '指弹练习方法论', '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (4, '节奏型基础训练.txt', 'doc_4.txt', 'txt', 344, 344, 1, 'ready', '常见节奏型说明', '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (5, '调弦与保养指南.txt', 'doc_5.txt', 'txt', 398, 398, 1, 'ready', '换弦与保养要点', '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (6, '读谱基础教程.txt', 'doc_6.txt', 'txt', 372, 372, 1, 'ready', '简谱与六线谱识读', '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (7, '谱友常见问题FAQ.txt', 'doc_7.txt', 'txt', 356, 356, 1, 'ready', '高频问题与解答', '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (8, '购课与会员说明.txt', 'doc_8.txt', 'txt', 408, 408, 1, 'ready', '会员权益与课程说明', '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (12, '有谱么曲谱库使用说明.txt', 'doc_1.txt', 'txt', 412, 412, 1, 'ready', '项目整体说明，演示用', '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (13, '吉他常用和弦速查表.txt', 'doc_2.txt', 'txt', 528, 528, 1, 'ready', 'C/G/D/A/E/Am 等基础和弦', '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (14, '指拨入门练习指南.txt', 'doc_3.txt', 'txt', 386, 386, 1, 'ready', '指弹练习方法论', '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (15, '节奏型基础训练.txt', 'doc_4.txt', 'txt', 344, 344, 1, 'ready', '常见节奏型说明', '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (16, '调弦与保养指南.txt', 'doc_5.txt', 'txt', 398, 398, 1, 'ready', '换弦与保养要点', '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (17, '读谱基础教程.txt', 'doc_6.txt', 'txt', 372, 372, 1, 'ready', '简谱与六线谱识读', '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (18, '谱友常见问题FAQ.txt', 'doc_7.txt', 'txt', 356, 356, 1, 'ready', '高频问题与解答', '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (19, '购课与会员说明.txt', 'doc_8.txt', 'txt', 408, 408, 1, 'ready', '会员权益与课程说明', '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (20, '有谱么曲谱库使用说明.txt', 'doc_1.txt', 'txt', 412, 412, 1, 'ready', '项目整体说明，演示用', '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (21, '吉他常用和弦速查表.txt', 'doc_2.txt', 'txt', 528, 528, 1, 'ready', 'C/G/D/A/E/Am 等基础和弦', '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (22, '指拨入门练习指南.txt', 'doc_3.txt', 'txt', 386, 386, 1, 'ready', '指弹练习方法论', '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (23, '节奏型基础训练.txt', 'doc_4.txt', 'txt', 344, 344, 1, 'ready', '常见节奏型说明', '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (24, '调弦与保养指南.txt', 'doc_5.txt', 'txt', 398, 398, 1, 'ready', '换弦与保养要点', '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (25, '读谱基础教程.txt', 'doc_6.txt', 'txt', 372, 372, 1, 'ready', '简谱与六线谱识读', '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (26, '谱友常见问题FAQ.txt', 'doc_7.txt', 'txt', 356, 356, 1, 'ready', '高频问题与解答', '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (27, '购课与会员说明.txt', 'doc_8.txt', 'txt', 408, 408, 1, 'ready', '会员权益与课程说明', '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (28, '有谱么曲谱库使用说明.txt', 'doc_1.txt', 'txt', 412, 412, 1, 'ready', '项目整体说明，演示用', '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (29, '吉他常用和弦速查表.txt', 'doc_2.txt', 'txt', 528, 528, 1, 'ready', 'C/G/D/A/E/Am 等基础和弦', '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (30, '指拨入门练习指南.txt', 'doc_3.txt', 'txt', 386, 386, 1, 'ready', '指弹练习方法论', '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (31, '节奏型基础训练.txt', 'doc_4.txt', 'txt', 344, 344, 1, 'ready', '常见节奏型说明', '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (32, '调弦与保养指南.txt', 'doc_5.txt', 'txt', 398, 398, 1, 'ready', '换弦与保养要点', '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (33, '读谱基础教程.txt', 'doc_6.txt', 'txt', 372, 372, 1, 'ready', '简谱与六线谱识读', '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (34, '谱友常见问题FAQ.txt', 'doc_7.txt', 'txt', 356, 356, 1, 'ready', '高频问题与解答', '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (35, '购课与会员说明.txt', 'doc_8.txt', 'txt', 408, 408, 1, 'ready', '会员权益与课程说明', '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (36, '有谱么曲谱库使用说明.txt', 'doc_1.txt', 'txt', 412, 412, 1, 'ready', '项目整体说明，演示用', '2026-12-10 05:52:45');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (37, '吉他常用和弦速查表.txt', 'doc_2.txt', 'txt', 528, 528, 1, 'ready', 'C/G/D/A/E/Am 等基础和弦', '2026-12-10 05:52:45');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (38, '指拨入门练习指南.txt', 'doc_3.txt', 'txt', 386, 386, 1, 'ready', '指弹练习方法论', '2026-12-10 05:52:45');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (39, '节奏型基础训练.txt', 'doc_4.txt', 'txt', 344, 344, 1, 'ready', '常见节奏型说明', '2026-12-10 05:52:45');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (40, '调弦与保养指南.txt', 'doc_5.txt', 'txt', 398, 398, 1, 'ready', '换弦与保养要点', '2026-12-10 05:52:45');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (41, '读谱基础教程.txt', 'doc_6.txt', 'txt', 372, 372, 1, 'ready', '简谱与六线谱识读', '2026-12-10 05:52:45');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (42, '谱友常见问题FAQ.txt', 'doc_7.txt', 'txt', 356, 356, 1, 'ready', '高频问题与解答', '2026-12-10 05:52:45');
INSERT INTO `zjh_kb_document` (`id`, `filename`, `stored_name`, `filetype`, `filesize`, `char_count`, `chunk_count`, `status`, `remark`, `created_at`) VALUES (43, '购课与会员说明.txt', 'doc_8.txt', 'txt', 408, 408, 1, 'ready', '会员权益与课程说明', '2026-12-10 05:52:45');

-- ------------------------------------------------------------
-- 表 zjh_kb_chunk
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `zjh_kb_chunk`;
CREATE TABLE `zjh_kb_chunk` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '分块主键',
  `doc_id` int NOT NULL COMMENT '所属文档 ID',
  `chunk_index` int NOT NULL DEFAULT '0' COMMENT '分块序号',
  `content` text NOT NULL COMMENT '分块正文',
  `keywords` varchar(500) NOT NULL DEFAULT '' COMMENT '关键词（逗号分隔）',
  `score` float NOT NULL DEFAULT '0' COMMENT '向量维度摘要：关键词命中权重',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_chunk_doc` (`doc_id`)
) ENGINE=InnoDB AUTO_INCREMENT=44 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='知识库分块表';

INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (1, 1, 0, '有谱么是一站式智能曲谱应用，提供吉他、尤克里里、钢琴曲谱，支持转调、变调夹、节拍器与社区交流。', '有谱么,曲谱,应用,智能,吉他,尤克里里', 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (2, 2, 0, '常用和弦：C = x32010，G = 320003，D = xx0232，A = x02220，E = 022100，Am = x02210。', '和弦,C,G,D,A,E,Am,速查', 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (3, 3, 0, '指弹入门建议：先从分解和弦练起，右手 p-i-m-a 依次拨弦，速度从 60 BPM 逐步提升到 90 BPM。', '指弹,入门,分解和弦,右手,BPM,练习', 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (4, 4, 0, '基础节奏型：4/4 拍常见 down-down-up-up，2/4 拍常见 down-up，练习时先打拍再弹。', '节奏型,4/4,2/4,down,up,节拍', 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (5, 5, 0, '调弦建议每六个月一次，尼龙弦新琴前两周每天少量练习；琴颈变形可用调弦旋钮微调。', '调弦,换弦,保养,琴颈,尼龙弦', 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (6, 6, 0, '简谱数字即音级，1 唱作 do；六线谱上行是六根弦，数字是品位，0 表示空弦。', '简谱,六线谱,数字,品位,空弦,识读', 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (7, 7, 0, '常见问题：如何切换横竖屏？如何在手机端收藏曲谱？如何在后台查看我的练琴记录？', 'FAQ,横竖屏,收藏,练琴记录,后台', 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (8, 8, 0, '会员权益包含高清曲谱、无广告、离线下载与专项课程；谱豆可用于兑换 30 天会员。', '会员,权益,高清,无广告,谱豆,兑换', 0, '2026-12-03 02:10:43');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (12, 1, 0, '有谱么是一站式智能曲谱应用，提供吉他、尤克里里、钢琴曲谱，支持转调、变调夹、节拍器与社区交流。', '有谱么,曲谱,应用,智能,吉他,尤克里里', 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (13, 2, 0, '常用和弦：C = x32010，G = 320003，D = xx0232，A = x02220，E = 022100，Am = x02210。', '和弦,C,G,D,A,E,Am,速查', 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (14, 3, 0, '指弹入门建议：先从分解和弦练起，右手 p-i-m-a 依次拨弦，速度从 60 BPM 逐步提升到 90 BPM。', '指弹,入门,分解和弦,右手,BPM,练习', 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (15, 4, 0, '基础节奏型：4/4 拍常见 down-down-up-up，2/4 拍常见 down-up，练习时先打拍再弹。', '节奏型,4/4,2/4,down,up,节拍', 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (16, 5, 0, '调弦建议每六个月一次，尼龙弦新琴前两周每天少量练习；琴颈变形可用调弦旋钮微调。', '调弦,换弦,保养,琴颈,尼龙弦', 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (17, 6, 0, '简谱数字即音级，1 唱作 do；六线谱上行是六根弦，数字是品位，0 表示空弦。', '简谱,六线谱,数字,品位,空弦,识读', 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (18, 7, 0, '常见问题：如何切换横竖屏？如何在手机端收藏曲谱？如何在后台查看我的练琴记录？', 'FAQ,横竖屏,收藏,练琴记录,后台', 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (19, 8, 0, '会员权益包含高清曲谱、无广告、离线下载与专项课程；谱豆可用于兑换 30 天会员。', '会员,权益,高清,无广告,谱豆,兑换', 0, '2026-12-07 10:05:19');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (20, 1, 0, '有谱么是一站式智能曲谱应用，提供吉他、尤克里里、钢琴曲谱，支持转调、变调夹、节拍器与社区交流。', '有谱么,曲谱,应用,智能,吉他,尤克里里', 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (21, 2, 0, '常用和弦：C = x32010，G = 320003，D = xx0232，A = x02220，E = 022100，Am = x02210。', '和弦,C,G,D,A,E,Am,速查', 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (22, 3, 0, '指弹入门建议：先从分解和弦练起，右手 p-i-m-a 依次拨弦，速度从 60 BPM 逐步提升到 90 BPM。', '指弹,入门,分解和弦,右手,BPM,练习', 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (23, 4, 0, '基础节奏型：4/4 拍常见 down-down-up-up，2/4 拍常见 down-up，练习时先打拍再弹。', '节奏型,4/4,2/4,down,up,节拍', 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (24, 5, 0, '调弦建议每六个月一次，尼龙弦新琴前两周每天少量练习；琴颈变形可用调弦旋钮微调。', '调弦,换弦,保养,琴颈,尼龙弦', 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (25, 6, 0, '简谱数字即音级，1 唱作 do；六线谱上行是六根弦，数字是品位，0 表示空弦。', '简谱,六线谱,数字,品位,空弦,识读', 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (26, 7, 0, '常见问题：如何切换横竖屏？如何在手机端收藏曲谱？如何在后台查看我的练琴记录？', 'FAQ,横竖屏,收藏,练琴记录,后台', 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (27, 8, 0, '会员权益包含高清曲谱、无广告、离线下载与专项课程；谱豆可用于兑换 30 天会员。', '会员,权益,高清,无广告,谱豆,兑换', 0, '2026-12-07 10:19:24');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (28, 1, 0, '有谱么是一站式智能曲谱应用，提供吉他、尤克里里、钢琴曲谱，支持转调、变调夹、节拍器与社区交流。', '有谱么,曲谱,应用,智能,吉他,尤克里里', 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (29, 2, 0, '常用和弦：C = x32010，G = 320003，D = xx0232，A = x02220，E = 022100，Am = x02210。', '和弦,C,G,D,A,E,Am,速查', 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (30, 3, 0, '指弹入门建议：先从分解和弦练起，右手 p-i-m-a 依次拨弦，速度从 60 BPM 逐步提升到 90 BPM。', '指弹,入门,分解和弦,右手,BPM,练习', 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (31, 4, 0, '基础节奏型：4/4 拍常见 down-down-up-up，2/4 拍常见 down-up，练习时先打拍再弹。', '节奏型,4/4,2/4,down,up,节拍', 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (32, 5, 0, '调弦建议每六个月一次，尼龙弦新琴前两周每天少量练习；琴颈变形可用调弦旋钮微调。', '调弦,换弦,保养,琴颈,尼龙弦', 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (33, 6, 0, '简谱数字即音级，1 唱作 do；六线谱上行是六根弦，数字是品位，0 表示空弦。', '简谱,六线谱,数字,品位,空弦,识读', 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (34, 7, 0, '常见问题：如何切换横竖屏？如何在手机端收藏曲谱？如何在后台查看我的练琴记录？', 'FAQ,横竖屏,收藏,练琴记录,后台', 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (35, 8, 0, '会员权益包含高清曲谱、无广告、离线下载与专项课程；谱豆可用于兑换 30 天会员。', '会员,权益,高清,无广告,谱豆,兑换', 0, '2026-12-10 05:52:17');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (36, 1, 0, '有谱么是一站式智能曲谱应用，提供吉他、尤克里里、钢琴曲谱，支持转调、变调夹、节拍器与社区交流。', '有谱么,曲谱,应用,智能,吉他,尤克里里', 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (37, 2, 0, '常用和弦：C = x32010，G = 320003，D = xx0232，A = x02220，E = 022100，Am = x02210。', '和弦,C,G,D,A,E,Am,速查', 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (38, 3, 0, '指弹入门建议：先从分解和弦练起，右手 p-i-m-a 依次拨弦，速度从 60 BPM 逐步提升到 90 BPM。', '指弹,入门,分解和弦,右手,BPM,练习', 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (39, 4, 0, '基础节奏型：4/4 拍常见 down-down-up-up，2/4 拍常见 down-up，练习时先打拍再弹。', '节奏型,4/4,2/4,down,up,节拍', 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (40, 5, 0, '调弦建议每六个月一次，尼龙弦新琴前两周每天少量练习；琴颈变形可用调弦旋钮微调。', '调弦,换弦,保养,琴颈,尼龙弦', 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (41, 6, 0, '简谱数字即音级，1 唱作 do；六线谱上行是六根弦，数字是品位，0 表示空弦。', '简谱,六线谱,数字,品位,空弦,识读', 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (42, 7, 0, '常见问题：如何切换横竖屏？如何在手机端收藏曲谱？如何在后台查看我的练琴记录？', 'FAQ,横竖屏,收藏,练琴记录,后台', 0, '2026-12-10 05:52:45');
INSERT INTO `zjh_kb_chunk` (`id`, `doc_id`, `chunk_index`, `content`, `keywords`, `score`, `created_at`) VALUES (43, 8, 0, '会员权益包含高清曲谱、无广告、离线下载与专项课程；谱豆可用于兑换 30 天会员。', '会员,权益,高清,无广告,谱豆,兑换', 0, '2026-12-10 05:52:45');

-- ------------------------------------------------------------
-- 表 zjh_review_result
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `zjh_review_result`;
CREATE TABLE `zjh_review_result` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '结果主键',
  `source_text` text NOT NULL COMMENT '待分析的评论原文',
  `sentiment` varchar(20) NOT NULL DEFAULT 'neutral' COMMENT '情感极性：positive/neutral/negative',
  `confidence` float NOT NULL DEFAULT '0' COMMENT '置信度 0~1',
  `aspects` varchar(255) NOT NULL DEFAULT '' COMMENT '涉及维度，逗号分隔',
  `entities` varchar(500) NOT NULL DEFAULT '' COMMENT '实体列表，JSON 字符串',
  `summary` varchar(255) NOT NULL DEFAULT '' COMMENT '一句话摘要',
  `need_review` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否需要人工复核：1 是',
  `retry_count` int NOT NULL DEFAULT '0' COMMENT '校验失败重试次数',
  `raw_output` text COMMENT '模型原始返回',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_review_created` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=47 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='评论情感分析结果表';

INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (1, '曲谱排版很清晰，转调后歌词也对得上，好用！', 'positive', 0.95, '排版,转调,歌词', '[{"name":"有谱么","type":"brand"}]', '排版清晰、转调准确，曲谱很好用。', 0, 0, NULL, '2026-12-03 02:10:43');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (2, '指板图有点小，撑大才能看清，建议优化。', 'neutral', 0.72, '指板图,显示', '[]', '指板图偏小，需要放大才能看清。', 1, 0, NULL, '2026-12-03 02:10:43');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (3, '下载后打不开，缓存清空也没用，浪费时间。', 'negative', 0.91, '下载,稳定性', '[]', '下载后无法打开，缓存清理无效。', 0, 1, NULL, '2026-12-03 02:10:43');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (4, '节拍器很准，练习效率提高了不少。', 'positive', 0.93, '节拍器,练习', '[]', '节拍器准确，练习效率提升。', 0, 0, NULL, '2026-12-03 02:10:43');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (5, '内容还行，就是更新太慢了。', 'neutral', 0.68, '内容,更新频率', '[]', '内容尚可，但更新频率偏低。', 1, 0, NULL, '2026-12-03 02:10:43');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (6, '客服响应很快，问题当场就解决了，点赞！', 'positive', 0.96, '客服,响应', '[]', '客服响应迅速，当场解决问题。', 0, 0, NULL, '2026-12-03 02:10:43');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (7, '滚屏速度和歌曲对不上，体验很差。', 'negative', 0.88, '滚屏,同步', '[]', '滚屏速度与歌曲不同步，体验差。', 0, 0, NULL, '2026-12-03 02:10:43');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (8, '希望增加更多古典吉他独奏谱。', 'neutral', 0.75, '曲谱类型,期望', '[]', '希望补充更多古典吉他独奏谱。', 1, 0, NULL, '2026-12-03 02:10:43');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (15, '曲谱排版很清晰，转调后歌词也对得上，好用！', 'positive', 0.95, '排版,转调,歌词', '[{"name":"有谱么","type":"brand"}]', '排版清晰、转调准确，曲谱很好用。', 0, 0, NULL, '2026-12-07 10:05:19');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (16, '指板图有点小，撑大才能看清，建议优化。', 'neutral', 0.72, '指板图,显示', '[]', '指板图偏小，需要放大才能看清。', 1, 0, NULL, '2026-12-07 10:05:19');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (17, '下载后打不开，缓存清空也没用，浪费时间。', 'negative', 0.91, '下载,稳定性', '[]', '下载后无法打开，缓存清理无效。', 0, 1, NULL, '2026-12-07 10:05:19');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (18, '节拍器很准，练习效率提高了不少。', 'positive', 0.93, '节拍器,练习', '[]', '节拍器准确，练习效率提升。', 0, 0, NULL, '2026-12-07 10:05:19');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (19, '内容还行，就是更新太慢了。', 'neutral', 0.68, '内容,更新频率', '[]', '内容尚可，但更新频率偏低。', 1, 0, NULL, '2026-12-07 10:05:19');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (20, '客服响应很快，问题当场就解决了，点赞！', 'positive', 0.96, '客服,响应', '[]', '客服响应迅速，当场解决问题。', 0, 0, NULL, '2026-12-07 10:05:19');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (21, '滚屏速度和歌曲对不上，体验很差。', 'negative', 0.88, '滚屏,同步', '[]', '滚屏速度与歌曲不同步，体验差。', 0, 0, NULL, '2026-12-07 10:05:19');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (22, '希望增加更多古典吉他独奏谱。', 'neutral', 0.75, '曲谱类型,期望', '[]', '希望补充更多古典吉他独奏谱。', 1, 0, NULL, '2026-12-07 10:05:19');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (23, '曲谱排版很清晰，转调后歌词也对得上，好用！', 'positive', 0.95, '排版,转调,歌词', '[{"name":"有谱么","type":"brand"}]', '排版清晰、转调准确，曲谱很好用。', 0, 0, NULL, '2026-12-07 10:19:24');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (24, '指板图有点小，撑大才能看清，建议优化。', 'neutral', 0.72, '指板图,显示', '[]', '指板图偏小，需要放大才能看清。', 1, 0, NULL, '2026-12-07 10:19:24');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (25, '下载后打不开，缓存清空也没用，浪费时间。', 'negative', 0.91, '下载,稳定性', '[]', '下载后无法打开，缓存清理无效。', 0, 1, NULL, '2026-12-07 10:19:24');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (26, '节拍器很准，练习效率提高了不少。', 'positive', 0.93, '节拍器,练习', '[]', '节拍器准确，练习效率提升。', 0, 0, NULL, '2026-12-07 10:19:24');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (27, '内容还行，就是更新太慢了。', 'neutral', 0.68, '内容,更新频率', '[]', '内容尚可，但更新频率偏低。', 1, 0, NULL, '2026-12-07 10:19:24');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (28, '客服响应很快，问题当场就解决了，点赞！', 'positive', 0.96, '客服,响应', '[]', '客服响应迅速，当场解决问题。', 0, 0, NULL, '2026-12-07 10:19:24');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (29, '滚屏速度和歌曲对不上，体验很差。', 'negative', 0.88, '滚屏,同步', '[]', '滚屏速度与歌曲不同步，体验差。', 0, 0, NULL, '2026-12-07 10:19:24');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (30, '希望增加更多古典吉他独奏谱。', 'neutral', 0.75, '曲谱类型,期望', '[]', '希望补充更多古典吉他独奏谱。', 1, 0, NULL, '2026-12-07 10:19:24');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (31, '曲谱排版很清晰，转调后歌词也对得上，好用！', 'positive', 0.95, '排版,转调,歌词', '[{"name":"有谱么","type":"brand"}]', '排版清晰、转调准确，曲谱很好用。', 0, 0, NULL, '2026-12-10 05:52:17');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (32, '指板图有点小，撑大才能看清，建议优化。', 'neutral', 0.72, '指板图,显示', '[]', '指板图偏小，需要放大才能看清。', 1, 0, NULL, '2026-12-10 05:52:17');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (33, '下载后打不开，缓存清空也没用，浪费时间。', 'negative', 0.91, '下载,稳定性', '[]', '下载后无法打开，缓存清理无效。', 0, 1, NULL, '2026-12-10 05:52:17');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (34, '节拍器很准，练习效率提高了不少。', 'positive', 0.93, '节拍器,练习', '[]', '节拍器准确，练习效率提升。', 0, 0, NULL, '2026-12-10 05:52:17');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (35, '内容还行，就是更新太慢了。', 'neutral', 0.68, '内容,更新频率', '[]', '内容尚可，但更新频率偏低。', 1, 0, NULL, '2026-12-10 05:52:17');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (36, '客服响应很快，问题当场就解决了，点赞！', 'positive', 0.96, '客服,响应', '[]', '客服响应迅速，当场解决问题。', 0, 0, NULL, '2026-12-10 05:52:17');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (37, '滚屏速度和歌曲对不上，体验很差。', 'negative', 0.88, '滚屏,同步', '[]', '滚屏速度与歌曲不同步，体验差。', 0, 0, NULL, '2026-12-10 05:52:17');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (38, '希望增加更多古典吉他独奏谱。', 'neutral', 0.75, '曲谱类型,期望', '[]', '希望补充更多古典吉他独奏谱。', 1, 0, NULL, '2026-12-10 05:52:17');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (39, '曲谱排版很清晰，转调后歌词也对得上，好用！', 'positive', 0.95, '排版,转调,歌词', '[{"name":"有谱么","type":"brand"}]', '排版清晰、转调准确，曲谱很好用。', 0, 0, NULL, '2026-12-10 05:52:45');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (40, '指板图有点小，撑大才能看清，建议优化。', 'neutral', 0.72, '指板图,显示', '[]', '指板图偏小，需要放大才能看清。', 1, 0, NULL, '2026-12-10 05:52:45');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (41, '下载后打不开，缓存清空也没用，浪费时间。', 'negative', 0.91, '下载,稳定性', '[]', '下载后无法打开，缓存清理无效。', 0, 1, NULL, '2026-12-10 05:52:45');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (42, '节拍器很准，练习效率提高了不少。', 'positive', 0.93, '节拍器,练习', '[]', '节拍器准确，练习效率提升。', 0, 0, NULL, '2026-12-10 05:52:45');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (43, '内容还行，就是更新太慢了。', 'neutral', 0.68, '内容,更新频率', '[]', '内容尚可，但更新频率偏低。', 1, 0, NULL, '2026-12-10 05:52:45');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (44, '客服响应很快，问题当场就解决了，点赞！', 'positive', 0.96, '客服,响应', '[]', '客服响应迅速，当场解决问题。', 0, 0, NULL, '2026-12-10 05:52:45');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (45, '滚屏速度和歌曲对不上，体验很差。', 'negative', 0.88, '滚屏,同步', '[]', '滚屏速度与歌曲不同步，体验差。', 0, 0, NULL, '2026-12-10 05:52:45');
INSERT INTO `zjh_review_result` (`id`, `source_text`, `sentiment`, `confidence`, `aspects`, `entities`, `summary`, `need_review`, `retry_count`, `raw_output`, `created_at`) VALUES (46, '希望增加更多古典吉他独奏谱。', 'neutral', 0.75, '曲谱类型,期望', '[]', '希望补充更多古典吉他独奏谱。', 1, 0, NULL, '2026-12-10 05:52:45');

-- ------------------------------------------------------------
-- 表 zjh_ai_platform
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `zjh_ai_platform`;
CREATE TABLE `zjh_ai_platform` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT '平台主键',
  `code` varchar(40) NOT NULL COMMENT '平台标识：siliconflow/qiniu',
  `name` varchar(60) NOT NULL COMMENT '平台名称',
  `base_url` varchar(160) NOT NULL COMMENT 'OpenAI 兼容 BaseURL',
  `model` varchar(80) NOT NULL COMMENT '模型 ID',
  `env_key` varchar(60) NOT NULL COMMENT '对应的环境变量名',
  `is_default` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否默认平台：1 是',
  `remark` varchar(160) NOT NULL DEFAULT '' COMMENT '备注',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_platform_code` (`code`)
) ENGINE=InnoDB AUTO_INCREMENT=27 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='大模型平台配置表';

INSERT INTO `zjh_ai_platform` (`id`, `code`, `name`, `base_url`, `model`, `env_key`, `is_default`, `remark`, `created_at`) VALUES (1, 'siliconflow', '硅基流动 SiliconFlow', 'https://api.siliconflow.cn/v1', 'deepseek-ai/DeepSeek-V4-Flash', 'SILICONFLOW_API_KEY', 1, '推荐平台，有新人免费额度，需实名认证并领取认证奖励券', '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_platform` (`id`, `code`, `name`, `base_url`, `model`, `env_key`, `is_default`, `remark`, `created_at`) VALUES (2, 'qiniu', '七牛云 AI 推理', 'https://api.qnaigc.com/v1', 'qiniu/conatus-free', 'QINIU_API_KEY', 0, 'OpenAI 兼容，切换时只改 baseURL 与 model', '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_platform` (`id`, `code`, `name`, `base_url`, `model`, `env_key`, `is_default`, `remark`, `created_at`) VALUES (3, 'siliconflow-qwen', '硅基流动 · 通义千问 Plus', 'https://api.siliconflow.cn/v1', 'Qwen/Qwen2.5-72B-Instruct', 'SILICONFLOW_API_KEY', 0, '同一 Key 下切换模型，用于对比不同模型输出差异', '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_platform` (`id`, `code`, `name`, `base_url`, `model`, `env_key`, `is_default`, `remark`, `created_at`) VALUES (4, 'siliconflow-glm', '硅基流动 · 智谱 GLM-4', 'https://api.siliconflow.cn/v1', 'THUDM/glm-4-9b-chat', 'SILICONFLOW_API_KEY', 0, '用于提示词工程的模型对比实验', '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_platform` (`id`, `code`, `name`, `base_url`, `model`, `env_key`, `is_default`, `remark`, `created_at`) VALUES (5, 'siliconflow-llama', '硅基流动 · Llama 3.1', 'https://api.siliconflow.cn/v1', 'meta-llama/Llama-3.1-8B-Instruct', 'SILICONFLOW_API_KEY', 0, '开源模型对照组', '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_platform` (`id`, `code`, `name`, `base_url`, `model`, `env_key`, `is_default`, `remark`, `created_at`) VALUES (6, 'qiniu-conatus', '七牛云 · Conatus Free', 'https://api.qnaigc.com/v1', 'qiniu/conatus-free', 'QINIU_API_KEY', 0, '七牛免费推理模型', '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_platform` (`id`, `code`, `name`, `base_url`, `model`, `env_key`, `is_default`, `remark`, `created_at`) VALUES (7, 'local-ollama', '本地 Ollama（离线演示）', 'http://127.0.0.1:11434/v1', 'qwen2.5:7b', 'LOCAL_API_KEY', 0, '无需联网，本机 Ollama 部署时可用', '2026-12-03 02:10:43');
INSERT INTO `zjh_ai_platform` (`id`, `code`, `name`, `base_url`, `model`, `env_key`, `is_default`, `remark`, `created_at`) VALUES (8, 'mock', 'Mock 模拟平台', 'http://127.0.0.1:8904/mock', 'mock-model', 'MOCK_API_KEY', 0, '未申请 Key 时的降级演示，返回本地构造回答', '2026-12-03 02:10:43');

SET FOREIGN_KEY_CHECKS = 1;

-- 导出完成：14 张表，352 行数据
