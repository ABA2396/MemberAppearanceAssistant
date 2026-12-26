// ==UserScript==
// @name         创作中心暗色模式助手
// @namespace    uye.member-dark
// @author       uye
// @version      0.4.0
// @description  给 B 站创作中心（member.bilibili.com）加可开关的暗色模式：运行时通过 CSSOM 对站方样式表逐声明做亮→暗映射（改版自适应，无需离线收集样式），左下角按钮切换亮/暗态，状态存 localStorage；色板沿用主站 night-mode 变量体系。
// @match        https://member.bilibili.com/*
// @match        https://message.bilibili.com/pages/nav/*
// @updateURL    https://raw.githubusercontent.com/ABA2396/MemberAppearanceAssistant/main/member-dark.user.js
// @downloadURL  https://raw.githubusercontent.com/ABA2396/MemberAppearanceAssistant/main/member-dark.user.js
// @license      GNU AGPLv3
// @run-at       document-start
// @grant        none
// ==/UserScript==
(function () {
    'use strict';

    const THEME_VARS = "html:root { --Ga0: #101011 !important; --Ga0_s: #1E2022 !important; --Ga0_t: #1E2022 !important; --Ga1: #0A0B0C !important; --Ga1_s: #232527 !important; --Ga1_t: #232527 !important; --Ga1_e: #232527 !important; --Ga2: #2F3134 !important; --Ga2_t: #2F3134 !important; --Ga3: #46494D !important; --Ga3_t: #46494D !important; --Ga4: #5E6267 !important; --Ga4_t: #5E6267 !important; --Ga5: #757A81 !important; --Ga5_t: #757A81 !important; --Ga6: #8B9097 !important; --Ga6_t: #8B9097 !important; --Ga7: #A2A7AE !important; --Ga7_t: #A2A7AE !important; --Ga8: #B9BDC2 !important; --Ga8_t: #B9BDC2 !important; --Ga9: #D0D3D7 !important; --Ga9_t: #D0D3D7 !important; --Ga10: #E7E9EB !important; --Ga10_t: #E7E9EB !important; --Ga11: #242628 !important; --Ga12: #1F2022 !important; --Ga12_s: #2B2C2F !important; --Ga13: #1A1B1D !important; --Ga13_s: #2F3134 !important; --Wh0: #17181A !important; --Wh0_s: #2F3134 !important; --Wh0_t: #17181A !important; --Ba0: #000000 !important; --Ba0_s: #FFFFFF !important; --Ba0_t: #000000 !important; --Pi0: #26161C !important; --Pi1: #2F1A22 !important; --Pi2: #472030 !important; --Pi3: #76304B !important; --Pi4: #A73E65 !important; --Pi5: #D44E7D !important; --Pi5_t: #D44E7D !important; --Pi6: #DC6D94 !important; --Pi7: #E38CAA !important; --Pi8: #EBABC1 !important; --Pi9: #F2CAD8 !important; --Pi10: #FAE9EF !important; --Ma0: #261525 !important; --Ma1: #2E182D !important; --Ma2: #461C43 !important; --Ma3: #72296C !important; --Ma4: #A13396 !important; --Ma5: #CB41BB !important; --Ma6: #D462C7 !important; --Ma7: #DD83D3 !important; --Ma8: #E6A4DE !important; --Ma9: #EFC5EA !important; --Ma10: #F8E6F6 !important; --Re0: #261314 !important; --Re1: #2E1617 !important; --Re2: #471A1C !important; --Re3: #742728 !important; --Re4: #A63131 !important; --Re5: #D1403E !important; --Re6: #D9615F !important; --Re7: #E18281 !important; --Re8: #E9A3A2 !important; --Re9: #F1C5C4 !important; --Re10: #F9E5E5 !important; --Or0: #28180F !important; --Or1: #301B10 !important; --Or2: #4A230E !important; --Or3: #783610 !important; --Or4: #A9490D !important; --Or5: #D66011 !important; --Or6: #DD7C3A !important; --Or7: #E49764 !important; --Or8: #EBB38D !important; --Or9: #F2CEB6 !important; --Or10: #FAEADF !important; --Ye0: #2A1E0F !important; --Ye1: #342410 !important; --Ye2: #4D300B !important; --Ye3: #7C4C08 !important; --Ye4: #AD6800 !important; --Ye5: #DB8700 !important; --Ye6: #E19C2C !important; --Ye7: #E7B158 !important; --Ye8: #EEC584 !important; --Ye9: #F4DAB1 !important; --Ye10: #FAEFDD !important; --Ly0: #2A2310 !important; --Ly1: #332A11 !important; --Ly2: #49390C !important; --Ly3: #745909 !important; --Ly4: #A27C00 !important; --Ly5: #CCA000 !important; --Ly6: #D5B02C !important; --Ly7: #DEC158 !important; --Ly8: #E7D184 !important; --Ly9: #EFE2B1 !important; --Ly10: #F8F2DD !important; --Lg0: #19220F !important; --Lg1: #1E2911 !important; --Lg2: #273C0E !important; --Lg3: #3C600F !important; --Lg4: #50840B !important; --Lg5: #67A70E !important; --Lg6: #81B638 !important; --Lg7: #9CC562 !important; --Lg8: #B6D58B !important; --Lg9: #D0E4B5 !important; --Lg10: #EBF3DF !important; --Gr0: #102017 !important; --Gr1: #11271B !important; --Gr2: #123923 !important; --Gr3: #175C34 !important; --Gr4: #198042 !important; --Gr5: #1FA251 !important; --Gr6: #46B26F !important; --Gr7: #6DC28D !important; --Gr8: #93D2AB !important; --Gr9: #BAE2C9 !important; --Gr10: #E1F3E8 !important; --Cy0: #0C1F20 !important; --Cy1: #0D2627 !important; --Cy2: #093739 !important; --Cy3: #085B5C !important; --Cy4: #028080 !important; --Cy5: #03A29F !important; --Cy6: #2FB2B0 !important; --Cy7: #5AC2C0 !important; --Cy8: #86D2D1 !important; --Cy9: #B2E2E1 !important; --Cy10: #DDF3F3 !important; --Lb0: #0A1B23 !important; --Lb1: #0B202A !important; --Lb2: #082D40 !important; --Lb3: #064A69 !important; --Lb4: #006996 !important; --Lb5: #0087BD !important; --Lb6: #2C9CC8 !important; --Lb7: #58B1D4 !important; --Lb8: #84C5DF !important; --Lb9: #B1DBEB !important; --Lb10: #DDEFF6 !important; --Bl0: #151826 !important; --Bl1: #181C2F !important; --Bl2: #1F2748 !important; --Bl3: #2E3C76 !important; --Bl4: #3B53A8 !important; --Bl5: #4B6BD4 !important; --Bl6: #6A85DB !important; --Bl7: #899EE3 !important; --Bl8: #A9B8EA !important; --Bl9: #C8D2F2 !important; --Bl10: #E7EBF9 !important; --Pu0: #1D1628 !important; --Pu1: #221A31 !important; --Pu2: #31214C !important; --Pu3: #4E317D !important; --Pu4: #6D3FB1 !important; --Pu5: #8C50E0 !important; --Pu6: #A06EE5 !important; --Pu7: #B48DEB !important; --Pu8: #C8ABF0 !important; --Pu9: #DBC9F5 !important; --Pu10: #F0E8FB !important; --Br0: #211D1B !important; --Br1: #282320 !important; --Br2: #382F2A !important; --Br3: #59483F !important; --Br4: #7A6154 !important; --Br5: #9A7C6A !important; --Br6: #AC9384 !important; --Br7: #BDA99E !important; --Br8: #CEBFB7 !important; --Br9: #E0D7D1 !important; --Br10: #F2EEEB !important; --Si0: #212325 !important; --Si1: #27292C !important; --Si2: #36393F !important; --Si3: #535962 !important; --Si4: #6F7987 !important; --Si5: #8C99AA !important; --Si6: #A0ABB9 !important; --Si7: #B4BCC7 !important; --Si8: #C8CED6 !important; --Si9: #DCE0E5 !important; --Si10: #F0F2F4 !important; --Ga0_rgb: 16, 16, 17 !important; --Ga0_s_rgb: 30, 32, 34 !important; --Ga0_t_rgb: 30, 32, 34 !important; --Ga1_rgb: 10, 11, 12 !important; --Ga1_s_rgb: 35, 37, 39 !important; --Ga1_t_rgb: 35, 37, 39 !important; --Ga1_e_rgb: 35, 37, 39 !important; --Ga2_rgb: 47, 49, 52 !important; --Ga2_t_rgb: 47, 49, 52 !important; --Ga3_rgb: 70, 73, 77 !important; --Ga3_t_rgb: 70, 73, 77 !important; --Ga4_rgb: 94, 98, 103 !important; --Ga4_t_rgb: 94, 98, 103 !important; --Ga5_rgb: 117, 122, 129 !important; --Ga5_t_rgb: 117, 122, 129 !important; --Ga6_rgb: 139, 144, 151 !important; --Ga6_t_rgb: 139, 144, 151 !important; --Ga7_rgb: 162, 167, 174 !important; --Ga7_t_rgb: 162, 167, 174 !important; --Ga8_rgb: 185, 189, 194 !important; --Ga8_t_rgb: 185, 189, 194 !important; --Ga9_rgb: 208, 211, 215 !important; --Ga9_t_rgb: 208, 211, 215 !important; --Ga10_rgb: 231, 233, 235 !important; --Ga10_t_rgb: 231, 233, 235 !important; --Ga11_rgb: 36, 38, 40 !important; --Ga12_rgb: 31, 32, 34 !important; --Ga12_s_rgb: 43, 44, 47 !important; --Ga13_rgb: 26, 27, 29 !important; --Ga13_s_rgb: 47, 49, 52 !important; --Wh0_rgb: 23, 24, 26 !important; --Wh0_s_rgb: 47, 49, 52 !important; --Wh0_t_rgb: 23, 24, 26 !important; --Ba0_rgb: 0, 0, 0 !important; --Ba0_s_rgb: 255, 255, 255 !important; --Ba0_t_rgb: 0, 0, 0 !important; --Pi0_rgb: 38, 22, 28 !important; --Pi1_rgb: 47, 26, 34 !important; --Pi2_rgb: 71, 32, 48 !important; --Pi3_rgb: 118, 48, 75 !important; --Pi4_rgb: 167, 62, 101 !important; --Pi5_rgb: 212, 78, 125 !important; --Pi5_t_rgb: 212, 78, 125 !important; --Pi6_rgb: 220, 109, 148 !important; --Pi7_rgb: 227, 140, 170 !important; --Pi8_rgb: 235, 171, 193 !important; --Pi9_rgb: 242, 202, 216 !important; --Pi10_rgb: 250, 233, 239 !important; --Ma0_rgb: 38, 21, 37 !important; --Ma1_rgb: 46, 24, 45 !important; --Ma2_rgb: 70, 28, 67 !important; --Ma3_rgb: 114, 41, 108 !important; --Ma4_rgb: 161, 51, 150 !important; --Ma5_rgb: 203, 65, 187 !important; --Ma6_rgb: 212, 98, 199 !important; --Ma7_rgb: 221, 131, 211 !important; --Ma8_rgb: 230, 164, 222 !important; --Ma9_rgb: 239, 197, 234 !important; --Ma10_rgb: 248, 230, 246 !important; --Re0_rgb: 38, 19, 20 !important; --Re1_rgb: 46, 22, 23 !important; --Re2_rgb: 71, 26, 28 !important; --Re3_rgb: 116, 39, 40 !important; --Re4_rgb: 166, 49, 49 !important; --Re5_rgb: 209, 64, 62 !important; --Re6_rgb: 217, 97, 95 !important; --Re7_rgb: 225, 130, 129 !important; --Re8_rgb: 233, 163, 162 !important; --Re9_rgb: 241, 197, 196 !important; --Re10_rgb: 249, 229, 229 !important; --Or0_rgb: 40, 24, 15 !important; --Or1_rgb: 48, 27, 16 !important; --Or2_rgb: 74, 35, 14 !important; --Or3_rgb: 120, 54, 16 !important; --Or4_rgb: 169, 73, 13 !important; --Or5_rgb: 214, 96, 17 !important; --Or6_rgb: 221, 124, 58 !important; --Or7_rgb: 228, 151, 100 !important; --Or8_rgb: 235, 179, 141 !important; --Or9_rgb: 242, 206, 182 !important; --Or10_rgb: 250, 234, 223 !important; --Ye0_rgb: 42, 30, 15 !important; --Ye1_rgb: 52, 36, 16 !important; --Ye2_rgb: 77, 48, 11 !important; --Ye3_rgb: 124, 76, 8 !important; --Ye4_rgb: 173, 104, 0 !important; --Ye5_rgb: 219, 135, 0 !important; --Ye6_rgb: 225, 156, 44 !important; --Ye7_rgb: 231, 177, 88 !important; --Ye8_rgb: 238, 197, 132 !important; --Ye9_rgb: 244, 218, 177 !important; --Ye10_rgb: 250, 239, 221 !important; --Ly0_rgb: 42, 35, 16 !important; --Ly1_rgb: 51, 42, 17 !important; --Ly2_rgb: 73, 57, 12 !important; --Ly3_rgb: 116, 89, 9 !important; --Ly4_rgb: 162, 124, 0 !important; --Ly5_rgb: 204, 160, 0 !important; --Ly6_rgb: 213, 176, 44 !important; --Ly7_rgb: 222, 193, 88 !important; --Ly8_rgb: 231, 209, 132 !important; --Ly9_rgb: 239, 226, 177 !important; --Ly10_rgb: 248, 242, 221 !important; --Lg0_rgb: 25, 34, 15 !important; --Lg1_rgb: 30, 41, 17 !important; --Lg2_rgb: 39, 60, 14 !important; --Lg3_rgb: 60, 96, 15 !important; --Lg4_rgb: 80, 132, 11 !important; --Lg5_rgb: 103, 167, 14 !important; --Lg6_rgb: 129, 182, 56 !important; --Lg7_rgb: 156, 197, 98 !important; --Lg8_rgb: 182, 213, 139 !important; --Lg9_rgb: 208, 228, 181 !important; --Lg10_rgb: 235, 243, 223 !important; --Gr0_rgb: 16, 32, 23 !important; --Gr1_rgb: 17, 39, 27 !important; --Gr2_rgb: 18, 57, 35 !important; --Gr3_rgb: 23, 92, 52 !important; --Gr4_rgb: 25, 128, 66 !important; --Gr5_rgb: 31, 162, 81 !important; --Gr6_rgb: 70, 178, 111 !important; --Gr7_rgb: 109, 194, 141 !important; --Gr8_rgb: 147, 210, 171 !important; --Gr9_rgb: 186, 226, 201 !important; --Gr10_rgb: 225, 243, 232 !important; --Cy0_rgb: 12, 31, 32 !important; --Cy1_rgb: 13, 38, 39 !important; --Cy2_rgb: 9, 55, 57 !important; --Cy3_rgb: 8, 91, 92 !important; --Cy4_rgb: 2, 128, 128 !important; --Cy5_rgb: 3, 162, 159 !important; --Cy6_rgb: 47, 178, 176 !important; --Cy7_rgb: 90, 194, 192 !important; --Cy8_rgb: 134, 210, 209 !important; --Cy9_rgb: 178, 226, 225 !important; --Cy10_rgb: 221, 243, 243 !important; --Lb0_rgb: 10, 27, 35 !important; --Lb1_rgb: 11, 32, 42 !important; --Lb2_rgb: 8, 45, 64 !important; --Lb3_rgb: 6, 74, 105 !important; --Lb4_rgb: 0, 105, 150 !important; --Lb5_rgb: 0, 135, 189 !important; --Lb6_rgb: 44, 156, 200 !important; --Lb7_rgb: 88, 177, 212 !important; --Lb8_rgb: 132, 197, 223 !important; --Lb9_rgb: 177, 219, 235 !important; --Lb10_rgb: 221, 239, 246 !important; --Bl0_rgb: 21, 24, 38 !important; --Bl1_rgb: 24, 28, 47 !important; --Bl2_rgb: 31, 39, 72 !important; --Bl3_rgb: 46, 60, 118 !important; --Bl4_rgb: 59, 83, 168 !important; --Bl5_rgb: 75, 107, 212 !important; --Bl6_rgb: 106, 133, 219 !important; --Bl7_rgb: 137, 158, 227 !important; --Bl8_rgb: 169, 184, 234 !important; --Bl9_rgb: 200, 210, 242 !important; --Bl10_rgb: 231, 235, 249 !important; --Pu0_rgb: 29, 22, 40 !important; --Pu1_rgb: 34, 26, 49 !important; --Pu2_rgb: 49, 33, 76 !important; --Pu3_rgb: 78, 49, 125 !important; --Pu4_rgb: 109, 63, 177 !important; --Pu5_rgb: 140, 80, 224 !important; --Pu6_rgb: 160, 110, 229 !important; --Pu7_rgb: 180, 141, 235 !important; --Pu8_rgb: 200, 171, 240 !important; --Pu9_rgb: 219, 201, 245 !important; --Pu10_rgb: 240, 232, 251 !important; --Br0_rgb: 33, 29, 27 !important; --Br1_rgb: 40, 35, 32 !important; --Br2_rgb: 56, 47, 42 !important; --Br3_rgb: 89, 72, 63 !important; --Br4_rgb: 122, 97, 84 !important; --Br5_rgb: 154, 124, 106 !important; --Br6_rgb: 172, 147, 132 !important; --Br7_rgb: 189, 169, 158 !important; --Br8_rgb: 206, 191, 183 !important; --Br9_rgb: 224, 215, 209 !important; --Br10_rgb: 242, 238, 235 !important; --Si0_rgb: 33, 35, 37 !important; --Si1_rgb: 39, 41, 44 !important; --Si2_rgb: 54, 57, 63 !important; --Si3_rgb: 83, 89, 98 !important; --Si4_rgb: 111, 121, 135 !important; --Si5_rgb: 140, 153, 170 !important; --Si6_rgb: 160, 171, 185 !important; --Si7_rgb: 180, 188, 199 !important; --Si8_rgb: 200, 206, 214 !important; --Si9_rgb: 220, 224, 229 !important; --Si10_rgb: 240, 242, 244 !important }";

    const STYLE_ID = 'member-dark-style';
    const STYLE_ATTR = 'data-member-dark';
    const BTN_ID = 'member-dark-toggle';
    const KEY = 'memberDarkOn';
    // 同源 iframe（图文编辑器、稿件管理、创作选择等）与顶层共用开关状态；
    // 信封弹层（message.bilibili.com 域 iframe）跨域不共享 localStorage，按默认开启注入
    const IS_TOP = window.top === window.self;

    function safeStorageGet(k) {
        try { return localStorage.getItem(k); } catch (e) { return null; }
    }
    function safeStorageSet(k, v) {
        try { localStorage.setItem(k, v); } catch (e) {}
    }

    // ---------------- 亮→暗颜色变换（声明级，色板基准为主站 night-mode） ----------------
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const toHex = (r, g, b) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
    const fmtRgba = (r, g, b, a) => {
        const rr = clamp(Math.round(r), 0, 255);
        const gg = clamp(Math.round(g), 0, 255);
        const bb = clamp(Math.round(b), 0, 255);
        if (a >= 0.999) return toHex(rr, gg, bb);
        return `rgba(${rr}, ${gg}, ${bb}, ${Number(clamp(a, 0, 1).toFixed(3))})`;
    };
    const hexToRgbArr = (hex) => {
        const n = parseInt(hex.slice(1), 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    // 相对感知亮度（Rec.601）与饱和度（max - min）
    const lum = ([r, g, b]) => 0.299 * r + 0.587 * g + 0.114 * b;
    const sat = ([r, g, b]) => Math.max(r, g, b) - Math.min(r, g, b);

    function hslToRgb(h, s, l) {
        const hh = ((h % 360) + 360) % 360;
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs((hh / 60) % 2 - 1));
        const m = l - c / 2;
        let r = 0, g = 0, b = 0;
        if (hh < 60) [r, g, b] = [c, x, 0];
        else if (hh < 120) [r, g, b] = [x, c, 0];
        else if (hh < 180) [r, g, b] = [0, c, x];
        else if (hh < 240) [r, g, b] = [0, x, c];
        else if (hh < 300) [r, g, b] = [x, 0, c];
        else [r, g, b] = [c, 0, x];
        return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
    }

    const NUM_PCT_RE = /^([+-]?(?:\d+\.?\d*|\.\d+))(%?)$/;
    const HUE_RE = /^([+-]?(?:\d+\.?\d*|\.\d+))(deg|rad|grad|turn)?$/i;

    function parseAlpha(tok) {
        if (tok == null) return 1;
        const m = tok.trim().match(NUM_PCT_RE);
        if (!m) return NaN;
        const v = parseFloat(m[1]);
        return m[2] ? clamp(v / 100, 0, 1) : clamp(v, 0, 1);
    }

    function parseRgbChannel(tok) {
        const m = tok.trim().match(NUM_PCT_RE);
        if (!m) return NaN;
        const v = parseFloat(m[1]);
        return m[2] ? v * 2.55 : v;
    }

    function parseHue(tok) {
        const m = tok.trim().match(HUE_RE);
        if (!m) return NaN;
        const v = parseFloat(m[1]);
        switch ((m[2] || '').toLowerCase()) {
            case 'rad': return v * 180 / Math.PI;
            case 'grad': return v * 0.9;
            case 'turn': return v * 360;
            default: return v;
        }
    }

    // 背景亮灰阶压到 15..86 的暗层次，覆盖 Element/AntD 常见亮灰边框（如 #c0c4cc）并保住明暗层距
    function darkBgRgb(rgb) {
        const newL = clamp(15 + (255 - lum(rgb)) * 1.1, 15, 86);
        return [newL, newL, newL];
    }
    // 文字灰处理：深灰字（原在白底）提亮成暗色文字；浅字与白字保留，避免误伤彩色按钮与深底文字
    function darkTextRgb(rgb) {
        const L = lum(rgb);
        if (L <= 55) return [231, 233, 235]; // #18191c 一类主文字 → #E7E9EB
        const t = (L - 55) / 75;             // #61666d 一类 → 插值到次文字
        return [231 - t * 56, 233 - t * 55, 235 - t * 53];
    }
    // 浅彩色底（选中态浅蓝、浅色提示条等）→ 同色相压暗
    function darkTintRgb([r, g, b]) {
        const k = 0.22;
        return [r * k + 30 * (1 - k), g * k + 33 * (1 - k), b * k + 36 * (1 - k)];
    }

    // 精确映射：高频品牌蓝色直接对号保留或微调
    const EXACT = {
        '#00a1d6': [0, 161, 214],
        '#00b5e5': [35, 173, 229],
        '#00aeec': [35, 173, 229],
    };
    const TEXT_PROPS = /^(color|caret-color|-webkit-text-fill-color|-webkit-text-stroke-color|fill|stroke|text-decoration|text-decoration-color|text-emphasis|text-emphasis-color)$/;
    const COLOR_PROP_RE = /color|background|border|outline|shadow|fill|stroke|column-rule|text-decoration|text-emphasis|caret|accent|scrollbar/i;
    // 函数参数排除嵌套括号（如 rgba(255,255,255,var(--a))），避免截断右括号产出非法 CSS
    const COLOR_TOKEN_RE = /#[0-9a-fA-F]{3,8}\b|rgba?\([^()]+\)|hsla?\([^()]+\)|(?<![\w-])(?:white|black)(?![\w-])/gi;

    function transformColor(prop, r, g, b, a, raw, inGradient) {
        const rgb = [r, g, b];
        const key = toHex(r, g, b).toLowerCase();
        const L = lum(rgb), S = sat(rgb);

        // 透明端先处理：渐变透明端若原为白/浅灰，转为暗卡片透明端，避免过渡区泛白雾
        if (a <= 0.001) {
            return (inGradient && S < 30 && L >= 200) ? 'rgba(23, 24, 26, 0)' : raw;
        }

        if (TEXT_PROPS.test(prop)) {
            if (a < 0.5 && S >= 30) {
                const [cr, cg, cb] = EXACT[key] || rgb;
                return fmtRgba(cr, cg, cb, Math.min(a * 3, 0.35));
            }
            if (EXACT[key]) {
                const [er, eg, eb] = EXACT[key];
                if (er === Math.round(r) && eg === Math.round(g) && eb === Math.round(b)) return raw;
                return fmtRgba(er, eg, eb, a);
            }
            if (S < 30) {
                if (L >= 130) return raw; // 白/浅字保留（彩底或深底文字）
                const [nr, ng, nb] = darkTextRgb(rgb);
                return fmtRgba(nr, ng, nb, a); // 保留原透明度，维持禁用态与次级文字层次
            }
            return raw;
        }

        // 低透明彩色染色层（含品牌蓝淡底）：在暗底上几乎不可见，适度提升透明度
        if (a < 0.5 && S >= 30) {
            const [cr, cg, cb] = EXACT[key] || rgb;
            return fmtRgba(cr, cg, cb, Math.min(a * 3, 0.35));
        }

        if (EXACT[key]) {
            const [er, eg, eb] = EXACT[key];
            if (er === Math.round(r) && eg === Math.round(g) && eb === Math.round(b)) return raw;
            return fmtRgba(er, eg, eb, a);
        }

        if (S < 30) {
            if (a >= 0.95) {
                // 纯白统一映射到卡片档 #17181A，避免 hex 与 rgb 写法出现色差
                if (L >= 253) return fmtRgba(23, 24, 26, a);
                if (L >= 185) {
                    const [dr, dg, db] = darkBgRgb(rgb);
                    return fmtRgba(dr, dg, db, a);
                }
                return raw;
            }
            // 半透明亮灰/白：渐变中转为暗卡片色半透明，普通遮罩则减淡高光
            if (inGradient && L >= 200) return fmtRgba(23, 24, 26, a);
            if (L >= 235) return fmtRgba(255, 255, 255, a * 0.08);
            if (L >= 200) {
                const [dr, dg, db] = darkBgRgb(rgb);
                return fmtRgba(dr, dg, db, a);
            }
            return raw;
        }

        // 浅彩色底（柔和浅蓝/浅黄/浅绿提示条等，保留高饱和荧光色如纯黄 mark）
        if (L > 215 && S < 85) {
            const [tr, tg, tb] = darkTintRgb(rgb);
            return fmtRgba(tr, tg, tb, a);
        }
        return raw;
    }

    function parseAndMapToken(prop, tok, inGradient) {
        const lower = tok.toLowerCase();
        if (lower === 'white') return transformColor(prop, 255, 255, 255, 1, tok, inGradient);
        if (lower === 'black') return transformColor(prop, 0, 0, 0, 1, tok, inGradient);

        if (tok[0] === '#') {
            let h = tok.slice(1);
            if (h.length === 3 || h.length === 4) h = [...h].map(c => c + c).join('');
            if (h.length !== 6 && h.length !== 8) return tok;
            const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
            const [r, g, b] = hexToRgbArr('#' + h.slice(0, 6));
            return transformColor(prop, r, g, b, a, tok, inGradient);
        }

        if (lower.startsWith('rgb')) {
            const inner = tok.slice(tok.indexOf('(') + 1, -1).trim();
            // 兼容逗号分隔 rgb(r, g, b, a) 与空格分隔 rgb(r g b / a)
            let parts, alphaTok = null;
            if (inner.includes(',')) {
                parts = inner.split(',').map(s => s.trim());
                if (parts.length !== 3 && parts.length !== 4) return tok;
                if (parts.length === 4) alphaTok = parts[3];
            } else {
                const slash = inner.split('/');
                if (slash.length > 2) return tok;
                parts = slash[0].trim().split(/\s+/);
                if (parts.length !== 3) return tok;
                if (slash.length === 2) alphaTok = slash[1].trim();
            }
            const r = parseRgbChannel(parts[0]);
            const g = parseRgbChannel(parts[1]);
            const b = parseRgbChannel(parts[2]);
            const a = parseAlpha(alphaTok);
            if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b) || !Number.isFinite(a)) return tok;
            return transformColor(prop, r, g, b, a, tok, inGradient);
        }

        if (lower.startsWith('hsl')) {
            const inner = tok.slice(tok.indexOf('(') + 1, -1).trim();
            let parts, alphaTok = null;
            if (inner.includes(',')) {
                parts = inner.split(',').map(s => s.trim());
                if (parts.length !== 3 && parts.length !== 4) return tok;
                if (parts.length === 4) alphaTok = parts[3];
            } else {
                const slash = inner.split('/');
                if (slash.length > 2) return tok;
                parts = slash[0].trim().split(/\s+/);
                if (parts.length !== 3) return tok;
                if (slash.length === 2) alphaTok = slash[1].trim();
            }
            const h = parseHue(parts[0]);
            const sm = parts[1].match(NUM_PCT_RE);
            const lm = parts[2].match(NUM_PCT_RE);
            const a = parseAlpha(alphaTok);
            if (!Number.isFinite(h) || !sm || !sm[2] || !lm || !lm[2] || !Number.isFinite(a)) return tok;
            const s = clamp(parseFloat(sm[1]) / 100, 0, 1);
            const l = clamp(parseFloat(lm[1]) / 100, 0, 1);
            const [r, g, b] = hslToRgb(h, s, l);
            return transformColor(prop, r, g, b, a, tok, inGradient);
        }
        return tok;
    }

    function absolutizeUrlToken(urlToken, baseUrl) {
        if (!baseUrl) return urlToken;
        const m = urlToken.match(/^url\(\s*(["']?)([\s\S]*?)\1\s*\)$/i);
        if (!m) return urlToken;
        const rawUrl = m[2].trim();
        if (!rawUrl || /^(?:data:|blob:|#|https?:|\/\/)/i.test(rawUrl)) return urlToken;
        try {
            const abs = new URL(rawUrl, baseUrl).href;
            return `url("${abs.replace(/["\\]/g, '\\$&')}")`;
        } catch (e) {
            return urlToken;
        }
    }

    function mapColorValue(prop, val, baseUrl) {
        const urls = [];
        // 暂存 url(...) 内容避免内部字样被误替换，并按来源表地址绝对化相对路径防止注入文档后 404
        const masked = val.replace(/url\(\s*(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^)]*)\s*\)/gi, (m) => {
            const idx = urls.push(absolutizeUrlToken(m, baseUrl)) - 1;
            return `\u0000U${idx}\u0000`;
        });
        const inGradient = /gradient\(/i.test(masked);
        const mapped = masked.replace(COLOR_TOKEN_RE, (tok) => parseAndMapToken(prop, tok, inGradient));
        if (mapped === masked) return val;
        return urls.length ? mapped.replace(/\u0000U(\d+)\u0000/g, (_, i) => urls[+i]) : mapped;
    }

    // Chrome CSSOM 遇到含 var() 的简写属性时，迭代出的长属性全返回空串（Pending-Substitution），
    // 仅对能承载颜色的长属性反查对应简写，避免 border-radius / outline-offset 等误触发完整简写输出
    function addPendingShorthands(prop, set) {
        switch (prop) {
            case 'background-color':
            case 'background-image':
                set.add('background');
                return;
            case 'border-top-color':
                set.add('border'); set.add('border-top'); set.add('border-color');
                return;
            case 'border-right-color':
                set.add('border'); set.add('border-right'); set.add('border-color');
                return;
            case 'border-bottom-color':
                set.add('border'); set.add('border-bottom'); set.add('border-color');
                return;
            case 'border-left-color':
                set.add('border'); set.add('border-left'); set.add('border-color');
                return;
            case 'border-block-start-color':
                set.add('border-block'); set.add('border-block-start'); set.add('border-block-color');
                return;
            case 'border-block-end-color':
                set.add('border-block'); set.add('border-block-end'); set.add('border-block-color');
                return;
            case 'border-inline-start-color':
                set.add('border-inline'); set.add('border-inline-start'); set.add('border-inline-color');
                return;
            case 'border-inline-end-color':
                set.add('border-inline'); set.add('border-inline-end'); set.add('border-inline-color');
                return;
            case 'outline-color':
                set.add('outline');
                return;
            case 'text-decoration-color':
                set.add('text-decoration');
                return;
            case 'column-rule-color':
                set.add('column-rule');
                return;
            case 'text-emphasis-color':
                set.add('text-emphasis');
                return;
        }
    }

    function mapSingleProp(style, prop, val, baseUrl, forceImportant, out) {
        if (!val) return false;
        // 纯 url(...) 背景图无渐变无颜色时跳过；含 gradient 或简写颜色的继续映射
        if (/^url\(/i.test(val) && !/gradient\(/i.test(val)) {
            const stripped = val.replace(/url\(\s*(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[^)]*)\s*\)/gi, '');
            const hasColor = COLOR_TOKEN_RE.test(stripped);
            COLOR_TOKEN_RE.lastIndex = 0;
            if (!hasColor) return true;
        }
        const nv = mapColorValue(prop, val, baseUrl);
        if (nv !== val) {
            const imp = forceImportant || style.getPropertyPriority(prop) === 'important';
            out.push(`${prop}: ${nv}${imp ? ' !important' : ''}`);
        }
        return true;
    }

    function mapStyleDeclaration(style, baseUrl, forceImportant) {
        const out = [];
        let pending = null;
        for (let i = 0; i < style.length; i++) {
            const prop = style[i];
            // 跳过 CSS 自定义属性：b-style 变量由 THEME_VARS 统一接管，_u 常量与其他语义变量不能盲目压暗
            if (prop.startsWith('--')) continue;
            if (!COLOR_PROP_RE.test(prop)) continue;
            const val = style.getPropertyValue(prop).trim();
            if (!val) {
                if (!pending) pending = new Set();
                addPendingShorthands(prop, pending);
                continue;
            }
            mapSingleProp(style, prop, val, baseUrl, forceImportant, out);
        }
        if (pending) {
            let borderVal = '';
            let blockVal = '';
            let inlineVal = '';
            for (const sh of pending) {
                const val = style.getPropertyValue(sh).trim();
                if (!val) continue;
                // 若顶层简写已覆盖四边/双边颜色则跳过对应 *-color 简写，边简写仅在值完全相同时去重
                if (sh === 'border') {
                    borderVal = val;
                } else if (borderVal && (sh === 'border-color' || ((sh === 'border-top' || sh === 'border-right' || sh === 'border-bottom' || sh === 'border-left') && val === borderVal))) {
                    continue;
                } else if (sh === 'border-block') {
                    blockVal = val;
                } else if (blockVal && (sh === 'border-block-color' || ((sh === 'border-block-start' || sh === 'border-block-end') && val === blockVal))) {
                    continue;
                } else if (sh === 'border-inline') {
                    inlineVal = val;
                } else if (inlineVal && (sh === 'border-inline-color' || ((sh === 'border-inline-start' || sh === 'border-inline-end') && val === inlineVal))) {
                    continue;
                }
                mapSingleProp(style, sh, val, baseUrl, forceImportant, out);
            }
        }
        return out;
    }

    // ---------------- 动态映射引擎：基于原生 CSSOM，支持 Shadow DOM 与构造表独立注入 ----------------
    const fetchedSheets = new Map(); // 跨域/外链表 href → 已映射的基础暗色规则文本（不含表级 media 包装）
    const inFlightFetch = new Map(); // 进行中的跨域表 fetch Promise（并发去重）
    const fetchFailures = new Map(); // 跨域表尝试失败计数（最多尝试 3 次，含首次）
    const inlineCache = new WeakMap(); // 内联/构造表 → { sig, css, force }
    const trackedShadows = new Set(); // 已注入样式的 ShadowRoot（关闭时统一清空，断连时自动剔除）
    const shadowObservers = new WeakMap(); // ShadowRoot → MutationObserver
    const adoptedDarkSheets = new WeakMap(); // Document | ShadowRoot → 专属构造 CSSStyleSheet
    const watchedLinks = new WeakMap(); // HTMLLinkElement → 已绑定一次性 load 监听的 href 键

    function wrapMedia(css, mediaText) {
        if (!css) return '';
        const mt = (mediaText || '').trim();
        if (!mt || mt.toLowerCase() === 'all') return css;
        if (mt.toLowerCase() === 'print') return '';
        return `@media ${mt}{${css}}`;
    }

    function mapRuleList(rules, baseUrl, forceImportant) {
        let out = '';
        for (let i = 0; i < rules.length; i++) {
            const r = rules[i];
            // 先按分组/导入规则分派，再按 type === 1 处理 CSSStyleRule（现代 Chrome 的 CSSStyleRule 也有 .cssRules）
            if (r.type === 4) { // CSSMediaRule
                out += wrapMedia(mapRuleList(r.cssRules, baseUrl, forceImportant), r.media.mediaText);
            } else if (r.type === 12) { // CSSSupportsRule
                const inner = mapRuleList(r.cssRules, baseUrl, forceImportant);
                if (inner) out += `@supports ${r.conditionText}{${inner}}`;
            } else if (typeof CSSLayerBlockRule !== 'undefined' && r instanceof CSSLayerBlockRule) {
                const inner = mapRuleList(r.cssRules, baseUrl, forceImportant);
                if (inner) out += r.name ? `@layer ${r.name}{${inner}}` : `@layer{${inner}}`;
            } else if (typeof CSSContainerRule !== 'undefined' && r instanceof CSSContainerRule) {
                const inner = mapRuleList(r.cssRules, baseUrl, forceImportant);
                if (inner) {
                    const cond = (r.conditionText || '').trim();
                    const hasName = r.containerName && (cond === r.containerName || cond.startsWith(r.containerName + ' ') || cond.startsWith(r.containerName + '('));
                    const prefix = r.containerName && !hasName ? r.containerName + ' ' : '';
                    out += `@container ${prefix}${cond}{${inner}}`;
                }
            } else if (typeof CSSScopeRule !== 'undefined' && r instanceof CSSScopeRule) {
                const inner = mapRuleList(r.cssRules, baseUrl, forceImportant);
                if (inner) {
                    const start = r.start ? `(${r.start})` : '';
                    const end = r.end ? ` to (${r.end})` : '';
                    out += `@scope ${start}${end}{${inner}}`;
                }
            } else if (r.type === 3 && r.styleSheet && !r.styleSheet.disabled) { // CSSImportRule
                try {
                    let inner = mapRuleList(r.styleSheet.cssRules, r.styleSheet.href || baseUrl, forceImportant);
                    if (inner) {
                        if (r.layerName != null) {
                            inner = r.layerName ? `@layer ${r.layerName}{${inner}}` : `@layer{${inner}}`;
                        }
                        if (r.supportsText) inner = `@supports (${r.supportsText}){${inner}}`;
                        out += wrapMedia(inner, r.media?.mediaText);
                    }
                } catch (e) {}
            } else if (r.type === 1 && r.style && r.selectorText) { // CSSStyleRule（含 CSS Nesting 子规则）
                const decls = mapStyleDeclaration(r.style, baseUrl, forceImportant);
                const nested = (r.cssRules && r.cssRules.length) ? mapRuleList(r.cssRules, baseUrl, forceImportant) : '';
                if (decls.length || nested) {
                    out += `${r.selectorText}{${decls.join(';')}${decls.length && nested ? ';' : ''}${nested}}`;
                }
            } else if (typeof CSSNestedDeclarations !== 'undefined' && r instanceof CSSNestedDeclarations && r.style) {
                const decls = mapStyleDeclaration(r.style, baseUrl, forceImportant);
                if (decls.length) out += decls.join(';') + ';';
            }
        }
        return out;
    }

    // 跨域外链表 cssRules 抛 SecurityError：fetch 文本后优先用离线 CSSStyleSheet 解析，
    // 零 DOM 触碰且不触发 MutationObserver 或无效 @import；不支持时退回 media="not all" 临时 style
    function parseAndMapExternalCss(text, baseUrl, forceImportant) {
        try {
            const sheet = new CSSStyleSheet({ baseURL: baseUrl });
            sheet.replaceSync(text);
            return mapRuleList(sheet.cssRules, baseUrl, forceImportant);
        } catch (e) {}
        const st = document.createElement('style');
        st.setAttribute(STYLE_ATTR, '1');
        st.media = 'not all';
        st.textContent = text;
        (document.head || document.documentElement).appendChild(st);
        try {
            return st.sheet ? mapRuleList(st.sheet.cssRules, baseUrl, forceImportant) : '';
        } finally {
            st.remove();
        }
    }

    function isIgnoredSheet(ss) {
        if (!ss || ss._memberDark || ss.disabled) return true;
        if ((ss.media?.mediaText || '').trim().toLowerCase() === 'print') return true;
        const node = ss.ownerNode;
        if (node) {
            if (node.id === STYLE_ID || node.getAttribute?.(STYLE_ATTR) === '1') return true;
            // 跳过第三方扩展注入表（Dark Reader、SponsorBlock 等）
            if (node.id === 'sbCategoryColorStyle' || node.hasAttribute?.('data-darkreader-mode') || node.classList?.contains('darkreader')) return true;
        }
        // b-style 主题变量表（light/light_u/dark/map）已由 THEME_VARS 整体接管
        if (ss.href && /\/b-style\/theme\/(?:light|light_u|dark|map)\.css/i.test(ss.href)) return true;
        return false;
    }

    function hasPendingImport(rules) {
        for (let i = 0; i < rules.length; i++) {
            const r = rules[i];
            if (r.type !== 3) continue;
            if (!r.styleSheet) return true;
            if (r.styleSheet.disabled) continue;
            try {
                if (!r.styleSheet.cssRules.length || hasPendingImport(r.styleSheet.cssRules)) return true;
            } catch (e) {} // 跨域 @import 无法读取，不视为未就绪
        }
        return false;
    }

    // 轻量全量规则摘要（含同域 @import 子表），避免中部规则原地改色或延迟 @import 命中旧缓存
    function sheetSignature(rules) {
        let count = 0;
        let totalLen = 0;
        let hash = 2166136261;
        const visit = (list) => {
            for (let i = 0; i < list.length; i++) {
                const r = list[i];
                const txt = r.cssText || '';
                const len = txt.length;
                count++;
                totalLen += len;
                hash = Math.imul(hash ^ len, 16777619);
                for (let j = 0; j < len; j++) {
                    hash = Math.imul(hash ^ txt.charCodeAt(j), 16777619);
                }
                if (r.type === 3 && r.styleSheet) {
                    try { visit(r.styleSheet.cssRules); } catch (e) {}
                }
            }
        };
        visit(rules);
        return `${count}:${totalLen}:${hash >>> 0}`;
    }

    async function fetchAndMapHref(href, forceImportant) {
        const cacheKey = (forceImportant ? '!' : '') + href;
        if (fetchedSheets.has(cacheKey)) return fetchedSheets.get(cacheKey);
        const fails = fetchFailures.get(cacheKey) || 0;
        if (fails >= 3) return '';
        if (inFlightFetch.has(cacheKey)) return inFlightFetch.get(cacheKey);
        const job = (async () => {
            try {
                const res = await fetch(href, { credentials: 'omit' });
                if (res.ok) {
                    const css = parseAndMapExternalCss(await res.text(), href, forceImportant);
                    fetchedSheets.set(cacheKey, css);
                    fetchFailures.delete(cacheKey);
                    return css;
                }
            } catch (e) {}
            fetchFailures.set(cacheKey, (fetchFailures.get(cacheKey) || 0) + 1);
            return '';
        })();
        inFlightFetch.set(cacheKey, job);
        try { return await job; } finally { inFlightFetch.delete(cacheKey); }
    }

    async function mapSheet(ss, forceImportant) {
        if (isIgnoredSheet(ss)) return '';
        const mediaText = ss.media?.mediaText || '';
        if (ss.href) {
            const cacheKey = (forceImportant ? '!' : '') + ss.href;
            let baseCss;
            if (fetchedSheets.has(cacheKey)) {
                baseCss = fetchedSheets.get(cacheKey);
            } else {
                let rules = null;
                try { rules = ss.cssRules; } catch (e) { rules = null; }
                if (rules !== null) {
                    // 加载中的空同源表或含未就绪 @import 子表时不落缓存，等待加载完成后补全
                    if (!rules.length) return '';
                    baseCss = mapRuleList(rules, ss.href, forceImportant);
                    if (!hasPendingImport(rules)) fetchedSheets.set(cacheKey, baseCss);
                } else {
                    baseCss = await fetchAndMapHref(ss.href, forceImportant);
                }
            }
            return wrapMedia(baseCss, mediaText);
        }
        let rules;
        try { rules = ss.cssRules; } catch (e) { return ''; }
        if (!rules || !rules.length) return '';
        const sig = sheetSignature(rules);
        const cached = inlineCache.get(ss);
        if (cached && cached.sig === sig && cached.force === forceImportant) {
            return wrapMedia(cached.css, mediaText);
        }
        const css = mapRuleList(rules, document.baseURI, forceImportant);
        inlineCache.set(ss, { sig, css, force: forceImportant });
        return wrapMedia(css, mediaText);
    }

    function isStylesheetLink(link) {
        if (!link || link.tagName !== 'LINK') return false;
        const rel = (link.getAttribute('rel') || '').toLowerCase().split(/\s+/);
        return rel.includes('stylesheet');
    }

    function watchLink(link, forceRewatch) {
        if (!isStylesheetLink(link)) return;
        if (!forceRewatch && link.sheet) return;
        const hrefKey = link.getAttribute('href') || '';
        if (watchedLinks.get(link) === hrefKey) return;
        watchedLinks.set(link, hrefKey);
        const clearWatched = () => {
            if (watchedLinks.get(link) === hrefKey) watchedLinks.delete(link);
        };
        link.addEventListener('load', () => {
            clearWatched();
            if (darkOn) scheduleScan(50);
        }, { once: true });
        link.addEventListener('error', clearWatched, { once: true });
    }

    function watchPendingLinks(root) {
        if (!root) return;
        if (root.nodeType === 1 && root.tagName === 'LINK') {
            watchLink(root);
            return;
        }
        if (!root.querySelectorAll) return;
        const links = root.querySelectorAll('link[rel~="stylesheet"]');
        for (let i = 0; i < links.length; i++) watchLink(links[i]);
    }

    function observeShadowRoot(sr) {
        if (shadowObservers.has(sr)) return;
        const obs = new MutationObserver((mutations) => {
            if (!darkOn) return;
            for (let i = 0; i < mutations.length; i++) {
                const m = mutations[i];
                if (m.target && m.target.nodeType === 1 && m.target.tagName === 'STYLE') {
                    if (m.target.getAttribute(STYLE_ATTR) === '1') continue;
                    scheduleScan(150);
                    return;
                }
                for (let j = 0; j < m.addedNodes.length; j++) {
                    if (nodeMayCarryStyles(m.addedNodes[j], true)) { scheduleScan(150); return; }
                }
                for (let j = 0; j < m.removedNodes.length; j++) {
                    if (nodeMayCarryStyles(m.removedNodes[j], false)) { scheduleScan(150); return; }
                }
            }
        });
        obs.observe(sr, { childList: true, subtree: true });
        shadowObservers.set(sr, obs);
        trackedShadows.add(sr);
    }

    function collectShadowRoots(root, out) {
        const base = root === document ? document.body : root;
        if (!base) return;
        const all = base.querySelectorAll('*');
        for (let i = 0; i < all.length; i++) {
            const sr = all[i].shadowRoot;
            if (sr) {
                out.push(sr);
                observeShadowRoot(sr);
                watchPendingLinks(sr);
                collectShadowRoots(sr, out);
            } else if (all[i].tagName.includes('-')) {
                watchPendingCustomTag(all[i].tagName);
            }
        }
    }

    // 分别映射普通样式表与 adoptedStyleSheets：adopted 表通过专属构造 CSSStyleSheet 追加至末尾，
    // 在同级自然压过原表而无需强加 !important，避免覆盖高特异性品牌色状态与内联样式
    async function mapRootSheets(root) {
        const regularEntries = [...(root.styleSheets || [])];
        const adoptedEntries = [...(root.adoptedStyleSheets || [])].filter(ss => ss && !ss._memberDark);
        const [regularParts, adoptedParts] = await Promise.all([
            Promise.all(regularEntries.map(ss => mapSheet(ss, false))),
            Promise.all(adoptedEntries.map(ss => mapSheet(ss, false))),
        ]);
        return {
            regularCss: regularParts.filter(Boolean).join('\n'),
            adoptedCss: adoptedParts.filter(Boolean).join('\n'),
        };
    }

    function applyAdoptedDarkSheet(root, css) {
        if (!('adoptedStyleSheets' in root)) return false;
        let sheet = adoptedDarkSheets.get(root);
        if (!css) {
            if (sheet) {
                try { sheet.replaceSync(''); } catch (e) {}
                sheet._lastCss = '';
                const list = root.adoptedStyleSheets || [];
                if (list.includes(sheet)) {
                    try { root.adoptedStyleSheets = list.filter(s => s !== sheet); } catch (e) {}
                }
            }
            return true;
        }
        try {
            if (!sheet) {
                sheet = new CSSStyleSheet();
                sheet._memberDark = true;
                adoptedDarkSheets.set(root, sheet);
            }
            if (sheet._lastCss !== css) {
                sheet.replaceSync(css);
                sheet._lastCss = css;
            }
            const list = root.adoptedStyleSheets || [];
            if (list[list.length - 1] !== sheet) {
                root.adoptedStyleSheets = [...list.filter(s => s !== sheet), sheet];
            }
            return true;
        } catch (e) {
            return false;
        }
    }

    function clearAdoptedDarkSheet(root) {
        const sheet = adoptedDarkSheets.get(root);
        if (!sheet) return;
        try { sheet.replaceSync(''); } catch (e) {}
        sheet._lastCss = '';
        try {
            const list = root.adoptedStyleSheets || [];
            if (list.includes(sheet)) root.adoptedStyleSheets = list.filter(s => s !== sheet);
        } catch (e) {}
    }

    async function mapAdoptedFallback(root) {
        const adoptedEntries = [...(root.adoptedStyleSheets || [])].filter(ss => ss && !ss._memberDark);
        const parts = await Promise.all(adoptedEntries.map(ss => mapSheet(ss, true)));
        return parts.filter(Boolean).join('\n');
    }

    function ensureShadowStyle(sr) {
        let st = sr.querySelector(`style[${STYLE_ATTR}="1"]`);
        if (!st) {
            st = document.createElement('style');
            st.setAttribute(STYLE_ATTR, '1');
        }
        if (sr.lastElementChild !== st) sr.appendChild(st);
        trackedShadows.add(sr);
        return st;
    }

    function cleanupShadowRoot(sr, disconnectObserver) {
        const st = sr.querySelector(`style[${STYLE_ATTR}="1"]`);
        if (st && st.textContent) st.textContent = '';
        clearAdoptedDarkSheet(sr);
        if (disconnectObserver) {
            const obs = shadowObservers.get(sr);
            if (obs) { obs.disconnect(); shadowObservers.delete(sr); }
        }
    }

    function clearShadowStyles() {
        for (const sr of trackedShadows) {
            cleanupShadowRoot(sr, true);
        }
        trackedShadows.clear();
    }

    // ---------------- 手写核心层：引擎之外的通用与定点兜底 ----------------
    const CORE_CSS = [
        // 编辑器分割线自定义变量兜底（eva3-toolbar-splitter 使用 --splitter-color）
        'html:root { --splitter-color: #2f3134 !important; }',
        // html 底色兜底，防止长页面与弹层遮罩外露白；标准 scrollbar-color 在同源 iframe 根滚动条同样生效
        'html { background: #0d0d0e !important; scrollbar-color: #2f3134 transparent; }',
        // 零特异性通用默认兜底：为未声明颜色的 body 与原生输入控件提供暗底亮字，不覆盖站方及动态引擎映射的具名状态
        ':where(body) { color: #e7e9eb; }',
        ':where(input[type="text"], input[type="search"], input[type="number"], input[type="password"],'
        + ' input[type="email"], input[type="tel"], input[type="url"], input[type="date"], textarea)'
        + ' { background: transparent; color: #e7e9eb; border-color: #2f3134; }',
        ':where(select, option) { background: #1f2022; color: #e7e9eb; border-color: #2f3134; }',
        ':where(input, textarea)::placeholder { color: #6e7278; }',
        // 顶栏信封与客服 SVG symbol 写死白圆底与黑描边，直接改 symbol 内部配色
        '#icon-headerV2-message rect, #icon-headerV2-service rect { fill: #242628 !important; fill-opacity: 1 !important; }',
        '#icon-headerV2-message path, #icon-headerV2-service path { stroke: #e7e9eb !important; }',
        // 图文编辑器（read-editor iframe）：画布压回近黑，让正文纸张 .main（#17181A）浮出层次
        'body:has(.eva3-web-editor) { background: #0d0d0e !important; }',
        // 充电管理页暗色统一：白底线稿反色，彩色奖牌与截图类配图仅降亮度
        '.rights.is-new__dashboard img.img { filter: invert(.92) hue-rotate(180deg); }',
        '.honor-panel__badge { filter: brightness(.8); clip-path: inset(0 0 20% 0); }',
        '.bottom-logo { filter: invert(1) hue-rotate(180deg); }',
        '.honor-panel::after { display: none !important; }',
        '.rights.is-new__dashboard img.img[src*="mask_bg_3"], .rights.is-new__dashboard img.img[src*="mask_bg_4"], .rights.is-new__dashboard img.img[src*="mask_bg_6"] { filter: brightness(.8); }',
        // 充电挑战横幅：亮色渐变背景反色后呈暗色渐变，子元素压深以经容器反色后呈浅字
        '.set-entry_general { filter: invert(1) hue-rotate(180deg); }',
        '.set-entry_general * { color: #18191c !important; }',
        // Ant Design 输入框：亮色主题特异性高，用 !important 覆盖
        '.ant-input-outlined .ant-input, input.ant-input-outlined { color: #e7e9eb !important; border-color: #2f3134 !important; background: transparent !important; }',
        '.ant-input-affix-wrapper.ant-input-outlined { background: transparent !important; border-color: #2f3134 !important; }',
        '.ant-input-outlined .ant-input::placeholder { color: #6e7278 !important; }',
        // bcc 表格表头弱灰 #757575 在暗底对比偏低，提到次级文本档
        'th .bcc-table__cell, th .bcc-table__cell .bcc-table__sort { color: #99a2aa; }',
        // 数据中心首页与 data-up 页图表 canvas 反色，让亮色轴文字变浅并保留折线色相
        '.dc-section-item_body .echarts { filter: invert(1) hue-rotate(180deg); }',
        '.core-data canvas, .chart-main canvas { filter: invert(1) hue-rotate(180deg); }',
        // ECharts 悬停提示：JS 内联白底浮层统一压暗
        'div[style*="position: absolute"][style*="background-color: rgb(255, 255, 255)"]'
        + ' { background-color: #1f2022 !important; color: #e7e9eb !important; }',
        '::selection { background: #00a1d6; color: #fff; }',
    ].join('\n');

    // 默认开启：只有手动关闭过才记住 ｢0｣
    let styleEl = null;
    let lastMainStyleCss = '';
    let lastMainAdopted = '';
    let darkOn = safeStorageGet(KEY) !== '0';

    function darkReaderActive() {
        return !!(document.documentElement?.getAttribute('data-darkreader-scheme') ||
            document.querySelector('style.darkreader, style[data-darkreader-mode]'));
    }

    // 挂到并始终维持在 documentElement 末尾（body 之后）：document-start 预创建时会排在 head/body 之前，
    // 每次确保末尾才能在同特异性级联中稳压站方样式表与动态插入的 :root 亮值变量表
    function ensureStyleEl() {
        const root = document.documentElement;
        if (!root) return null;
        if (!styleEl || !styleEl.isConnected) {
            styleEl = document.getElementById(STYLE_ID);
            if (!styleEl) {
                styleEl = document.createElement('style');
                styleEl.id = STYLE_ID;
                styleEl.setAttribute(STYLE_ATTR, '1');
            }
        }
        if (root.lastElementChild !== styleEl) {
            root.appendChild(styleEl);
        }
        return styleEl;
    }

    function writeMainStyle(mappedCss) {
        const el = ensureStyleEl();
        if (!el) return;
        // THEME_VARS 在最前，动态映射居中，CORE_CSS 在最后确保手写定点兜底能覆盖引擎结果
        const next = mappedCss
            ? THEME_VARS + '\n' + mappedCss + '\n' + CORE_CSS
            : THEME_VARS + '\n' + CORE_CSS;
        if (el.textContent !== next) el.textContent = next;
    }

    function restoreMainStyle() {
        applyAdoptedDarkSheet(document, lastMainAdopted);
        writeMainStyle(lastMainStyleCss);
    }

    const MIN_SCAN_GAP = 450;
    let scanTimer = null, scanDue = 0, scanning = false, rescanDelay = Infinity, lastScanEnd = -MIN_SCAN_GAP;
    function scheduleScan(delay = 200) {
        if (!darkOn) return;
        if (scanning) { rescanDelay = Math.min(rescanDelay, delay); return; }
        const now = performance.now();
        const wait = delay > 50 ? Math.max(delay, MIN_SCAN_GAP - (now - lastScanEnd)) : delay;
        const due = now + wait;
        if (scanTimer) {
            // 若新调度早于已排队定时器（如 link load 快路径），取消旧定时提前执行
            if (due >= scanDue) return;
            clearTimeout(scanTimer);
        }
        scanDue = due;
        scanTimer = setTimeout(runScan, wait);
    }

    async function runScan() {
        scanTimer = null;
        scanDue = 0;
        if (!darkOn) return;
        if (scanning) { rescanDelay = Math.min(rescanDelay, 150); return; }
        scanning = true;
        try {
            watchPendingLinks(document);
            const mainRes = await mapRootSheets(document);
            if (!darkOn) return;
            const mainAdoptedOk = applyAdoptedDarkSheet(document, mainRes.adoptedCss);
            if (mainAdoptedOk) {
                lastMainAdopted = mainRes.adoptedCss;
                lastMainStyleCss = mainRes.regularCss;
            } else {
                const fb = mainRes.adoptedCss ? await mapAdoptedFallback(document) : '';
                if (!darkOn) return;
                lastMainAdopted = '';
                lastMainStyleCss = [mainRes.regularCss, fb].filter(Boolean).join('\n');
            }
            writeMainStyle(lastMainStyleCss);

            // 递归扫描所有嵌套 ShadowRoot 并就地注入普通表与构造表
            const shadows = [];
            collectShadowRoots(document, shadows);
            const activeSet = new Set(shadows);
            for (const sr of trackedShadows) {
                if (!activeSet.has(sr) || !sr.host?.isConnected) {
                    cleanupShadowRoot(sr, !sr.host?.isConnected);
                    trackedShadows.delete(sr);
                }
            }
            const shadowResList = await Promise.all(shadows.map(sr => mapRootSheets(sr)));
            if (!darkOn) return;
            for (let i = 0; i < shadows.length; i++) {
                const sr = shadows[i];
                if (!sr.host?.isConnected) continue;
                const { regularCss, adoptedCss } = shadowResList[i];
                const adoptedOk = applyAdoptedDarkSheet(sr, adoptedCss);
                let styleCss = regularCss;
                if (!adoptedOk && adoptedCss) {
                    const fb = await mapAdoptedFallback(sr);
                    if (!darkOn) return;
                    styleCss = [regularCss, fb].filter(Boolean).join('\n');
                }
                if (styleCss) {
                    const st = ensureShadowStyle(sr);
                    if (st.textContent !== styleCss) st.textContent = styleCss;
                } else {
                    const existing = sr.querySelector(`style[${STYLE_ATTR}="1"]`);
                    if (existing && existing.textContent) existing.textContent = '';
                }
                if (styleCss || (adoptedOk && adoptedCss)) trackedShadows.add(sr);
            }
        } finally {
            scanning = false;
            lastScanEnd = performance.now();
            if (rescanDelay < Infinity && darkOn) {
                const nextDelay = rescanDelay;
                rescanDelay = Infinity;
                scheduleScan(nextDelay);
            }
        }
    }

    function syncButton(btn) {
        const b = btn || document.getElementById(BTN_ID);
        if (!b) return;
        b.textContent = darkOn ? '暗' : '亮';
        Object.assign(b.style, darkOn ? {
            background: 'rgba(35, 37, 39, .88)',
            color: '#e7e9eb',
            border: '1px solid rgba(255, 255, 255, .18)',
        } : {
            background: 'rgba(255, 255, 255, .92)',
            color: '#18191c',
            border: '1px solid rgba(0, 0, 0, .15)',
        });
        let tip = darkOn
            ? '当前：暗色模式（点击切换，按住拖动）'
            : '当前：亮色模式（点击切换，按住拖动）';
        if (darkReaderActive()) {
            tip += '（检测到 Dark Reader，建议对本站关闭以免样式冲突）';
        }
        b.title = tip;
    }

    function applyStyle(on) {
        const el = ensureStyleEl();
        if (document.documentElement) {
            document.documentElement.classList.toggle('night-mode', on);
        }
        if (on) {
            // 立即恢复最近一次动态映射缓存，避免关闭重开或自愈重建后丢失暗色层
            restoreMainStyle();
            scheduleScan(50);
        } else {
            if (scanTimer) { clearTimeout(scanTimer); scanTimer = null; }
            scanDue = 0;
            rescanDelay = Infinity;
            if (el) el.textContent = '';
            clearAdoptedDarkSheet(document);
            clearShadowStyles();
        }
        if (IS_TOP) syncButton();
    }

    // ---------------- 开关按钮（仅顶层，可拖动，带亮/暗状态区分） ----------------
    function buildButton() {
        const b = document.createElement('div');
        b.id = BTN_ID;
        const POS_KEY = KEY + 'BtnPos';
        Object.assign(b.style, {
            position: 'fixed', left: '18px', bottom: '18px', zIndex: 2147483646,
            width: '34px', height: '34px', lineHeight: '32px', textAlign: 'center',
            borderRadius: '50%', boxSizing: 'border-box',
            fontSize: '14px', fontWeight: '500', cursor: 'pointer', userSelect: 'none',
            boxShadow: '0 2px 8px rgba(0, 0, 0, .3)', touchAction: 'none',
        });
        try {
            const p = JSON.parse(safeStorageGet(POS_KEY) || 'null');
            if (p && typeof p.x === 'number' && typeof p.y === 'number') {
                b.style.left = Math.max(0, Math.min(p.x, innerWidth - 36)) + 'px';
                b.style.top = Math.max(0, Math.min(p.y, innerHeight - 36)) + 'px';
                b.style.bottom = 'auto';
            }
        } catch (e) {}
        syncButton(b);
        if (darkReaderActive()) {
            console.warn('[member-dark] 检测到 Dark Reader 活跃，建议对 member.bilibili.com 关闭，避免双重暗色冲突');
        }
        const DRAG_PX = 4;
        let sx = 0, sy = 0, ox = 0, oy = 0, moved = false, dragging = false;
        b.addEventListener('pointerdown', (e) => {
            if (e.button !== 0) return;
            const rect = b.getBoundingClientRect();
            sx = e.clientX; sy = e.clientY; ox = rect.left; oy = rect.top;
            moved = false; dragging = true;
            try { b.setPointerCapture(e.pointerId); } catch (err) {}
            e.preventDefault();
        });
        b.addEventListener('pointermove', (e) => {
            if (!dragging) return;
            const dx = e.clientX - sx, dy = e.clientY - sy;
            if (!moved && Math.hypot(dx, dy) > DRAG_PX) {
                moved = true;
                b.style.bottom = 'auto';
                b.style.cursor = 'grabbing';
            }
            if (!moved) return;
            b.style.left = Math.max(0, Math.min(ox + dx, innerWidth - b.offsetWidth)) + 'px';
            b.style.top = Math.max(0, Math.min(oy + dy, innerHeight - b.offsetHeight)) + 'px';
        });
        b.addEventListener('pointerup', () => {
            if (!dragging) return;
            dragging = false;
            b.style.cursor = 'pointer';
            if (moved) {
                safeStorageSet(POS_KEY, JSON.stringify({ x: b.offsetLeft, y: b.offsetTop }));
            } else {
                darkOn = !darkOn;
                safeStorageSet(KEY, darkOn ? '1' : '0');
                applyStyle(darkOn);
            }
        });
        b.addEventListener('pointercancel', () => {
            dragging = false;
            b.style.cursor = 'pointer';
        });
        return b;
    }

    // ---------------- 自愈与增量观测：收敛触发条件，同时覆盖样式更新、延迟 link 与自定义元素 ----------------
    let fixTimer = null;
    function scheduleFix() {
        if (fixTimer) return;
        fixTimer = setTimeout(() => {
            fixTimer = null;
            if (!styleEl || !styleEl.isConnected) {
                applyStyle(darkOn);
            } else if (darkOn) {
                ensureStyleEl();
                if (!styleEl.textContent) restoreMainStyle();
                if (document.documentElement && !document.documentElement.classList.contains('night-mode')) {
                    document.documentElement.classList.add('night-mode');
                }
            }
            if (IS_TOP && !document.getElementById(BTN_ID) && document.body) {
                document.body.appendChild(buildButton());
            }
        }, 500);
    }

    function isOwnNode(node) {
        return !!(node && node.nodeType === 1 && (node.id === STYLE_ID || node.id === BTN_ID || node.getAttribute?.(STYLE_ATTR) === '1'));
    }

    const pendingCustomTags = new Set();
    function watchPendingCustomTag(tagName) {
        if (!tagName || !tagName.includes('-') || typeof customElements === 'undefined') return;
        const lower = tagName.toLowerCase();
        if (pendingCustomTags.has(lower)) return;
        try {
            if (customElements.get(lower)) return;
            pendingCustomTags.add(lower);
            customElements.whenDefined(lower).then(() => {
                pendingCustomTags.delete(lower);
                if (darkOn) scheduleScan(200);
            }).catch(() => {});
        } catch (e) {
            pendingCustomTags.add(lower);
        }
    }

    function nodeMayCarryStyles(node, isAdded) {
        if (!node || node.nodeType !== 1 || isOwnNode(node)) return false;
        const tag = node.tagName;
        if (tag === 'STYLE' || isStylesheetLink(node) || tag === 'MICRO-APP' || tag === 'MICRO-APP-HEAD') {
            return true;
        }
        if (node.shadowRoot) return true;
        if (node.querySelector && node.querySelector('style, link[rel~="stylesheet"], micro-app')) {
            return true;
        }
        // 仅在节点确实带 shadowRoot 或未升级自定义元素首次出现时触发，避免纯 Light DOM 自定义元素反复全量重扫
        if (isAdded && tag.includes('-')) watchPendingCustomTag(tag);
        const descendants = node.getElementsByTagName ? node.getElementsByTagName('*') : null;
        if (descendants) {
            for (let i = 0; i < descendants.length; i++) {
                const el = descendants[i];
                if (el.shadowRoot) return true;
                if (isAdded && el.tagName.includes('-')) watchPendingCustomTag(el.tagName);
            }
        }
        return false;
    }

    function onMutations(mutations) {
        let needFix = false;
        let needScan = false;
        for (let i = 0; i < mutations.length; i++) {
            const m = mutations[i];
            if (m.type === 'attributes') {
                const t = m.target;
                if (t === document.documentElement && m.attributeName === 'class') {
                    if (darkOn && !document.documentElement.classList.contains('night-mode')) needFix = true;
                } else if (t.tagName === 'LINK') {
                    if (isStylesheetLink(t)) {
                        watchLink(t, m.attributeName === 'href' || m.attributeName === 'rel');
                        needScan = true;
                    } else if (m.attributeName === 'rel') {
                        needScan = true;
                    }
                } else if (t.tagName === 'STYLE' && m.attributeName === 'media' && !isOwnNode(t)) {
                    needScan = true;
                }
            } else if (m.type === 'childList') {
                const t = m.target;
                // 已有 <style> 文本内容原地更新（css-in-js / style-loader / micro-app 回填）
                if (t.nodeType === 1 && t.tagName === 'STYLE') {
                    if (!isOwnNode(t)) needScan = true;
                    continue;
                }
                if (t === document.documentElement) {
                    for (let j = 0; j < m.addedNodes.length; j++) {
                        const n = m.addedNodes[j];
                        if (isOwnNode(n)) continue;
                        needFix = true;
                        if (nodeMayCarryStyles(n, true)) {
                            watchPendingLinks(n);
                            needScan = true;
                        }
                    }
                    for (let j = 0; j < m.removedNodes.length; j++) {
                        const r = m.removedNodes[j];
                        // appendChild 移位会拆为独立 remove/add 记录，按微任务时态 r.isConnected 与末位状态区分真移除与自身重排
                        if (r.id === STYLE_ID && (!r.isConnected || document.documentElement.lastElementChild !== r)) needFix = true;
                        else if (!needScan && nodeMayCarryStyles(r, false)) needScan = true;
                    }
                    continue;
                }
                for (let j = 0; j < m.addedNodes.length; j++) {
                    const n = m.addedNodes[j];
                    if (nodeMayCarryStyles(n, true)) {
                        watchPendingLinks(n);
                        needScan = true;
                    }
                }
                for (let j = 0; j < m.removedNodes.length; j++) {
                    const r = m.removedNodes[j];
                    if (r.id === STYLE_ID || r.id === BTN_ID) {
                        needFix = true;
                    } else if (!needScan && nodeMayCarryStyles(r, false)) {
                        needScan = true;
                    }
                }
            }
            if (needFix && needScan) break;
        }
        if (needFix) scheduleFix();
        if (needScan && darkOn) scheduleScan(200);
    }

    // ---------------- 跨 frame 同步：顶层切换后，同源 iframe 跟随 ----------------
    window.addEventListener('storage', (e) => {
        if (e.key === KEY && e.newValue !== null) {
            darkOn = e.newValue === '1';
            applyStyle(darkOn);
        }
    });

    // document-start 阶段提前注入底色与变量，减轻首屏加载白闪
    function earlyInject() {
        if (!darkOn || !document.documentElement) return false;
        document.documentElement.classList.add('night-mode');
        writeMainStyle('');
        return true;
    }

    if (darkOn && !earlyInject()) {
        const rootObs = new MutationObserver(() => {
            if (!darkOn || earlyInject()) rootObs.disconnect();
        });
        rootObs.observe(document, { childList: true });
    }

    function mount() {
        if (IS_TOP && document.body) {
            const old = document.getElementById(BTN_ID);
            if (old) old.remove();
            document.body.appendChild(buildButton());
        }
        watchPendingLinks(document);
        applyStyle(darkOn);
        // 监听样式表增删、原地文本更新、link 属性变更、根类变化以及自定义元素/微前端挂载
        const obs = new MutationObserver(onMutations);
        obs.observe(document.documentElement, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['class', 'href', 'rel', 'media'],
        });
        window.addEventListener('load', () => {
            if (IS_TOP) syncButton();
            if (darkOn) {
                ensureStyleEl();
                scheduleScan(100);
            }
        }, { once: true });
    }

    if (document.body) mount();
    else document.addEventListener('DOMContentLoaded', mount, { once: true });
})();
