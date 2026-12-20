'use client';

import { kickSlug } from '@/lib/kickChannel';
import React, { useState, useEffect, useRef } from 'react';
import { useKickChat, type Message } from '@/lib/useKickChat';

type Badge = {
  type?: string;
  badge_type?: string;
  name?: string;
  text?: string;
  image_url?: string;
  selected?: boolean;
  active?: boolean;
  sort_order?: number;
};

// Kick fallback artwork from Casterlabs/Platform-SDKs (Kick/Badges)
// and romestylez/multi-chat-overlay (img/kick_mod.svg and kick_vip.svg).
const icons: Record<string, string> = {
  "og": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20version%3D%221.1%22%20x%3D%220px%22%20y%3D%220px%22%20viewBox%3D%220%200%2016%2016%22%20xml%3Aspace%3D%22preserve%22%20width%3D%2216%22%20height%3D%2216%22%3E%20%3Cg%3E%20%3ClinearGradient%20id%3D%22badge-og-gradient-1%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%2212.2%22%20y1%3D%22-180%22%20x2%3D%2212.2%22%20y2%3D%22-165.2556%22%20gradientTransform%3D%22matrix(1%200%200%20-1%200%20-164)%22%3E%20%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%2300FFF2%3B%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%23006399%3B%22%3E%3C%2Fstop%3E%20%3C%2FlinearGradient%3E%20%3Cpath%20style%3D%22fill%3Aurl(%23badge-og-gradient-1)%3B%22%20d%3D%22M16%2C16H9.2v-0.8H8.4v-8h0.8V6.4H16v3.2h-4.5v4.8H13v-1.6h-0.8v-1.6H16V16z%22%3E%3C%2Fpath%3E%20%3ClinearGradient%20id%3D%22badge-og-gradient-2%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%223.7636%22%20y1%3D%22-164.265%22%20x2%3D%224.0623%22%20y2%3D%22-179.9352%22%20gradientTransform%3D%22matrix(1%200%200%20-1%200%20-164)%22%3E%20%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%2300FFF2%3B%22%3E%3C%2Fstop%3E%20%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%23006399%3B%22%3E%3C%2Fstop%3E%20%3C%2FlinearGradient%3E%20%3Cpath%20style%3D%22fill%3Aurl(%23badge-og-gradient-2)%3B%22%20d%3D%22M6.8%2C8.8v0.8h-6V8.8H0v-8h0.8V0h6.1v0.8%20h0.8v8H6.8z%20M4.5%2C6.4V1.6H3v4.8H4.5z%22%3E%3C%2Fpath%3E%20%3Cpath%20style%3D%22fill%3A%2300FFF2%3B%22%20d%3D%22M6.8%2C15.2V16h-6v-0.8H0V8.8h0.8V8h6.1v0.8h0.8v6.4C7.7%2C15.2%2C6.8%2C15.2%2C6.8%2C15.2z%20M4.5%2C14.4V9.6H3v4.8%20C3%2C14.4%2C4.5%2C14.4%2C4.5%2C14.4z%22%3E%3C%2Fpath%3E%20%3Cpath%20style%3D%22fill%3A%2300FFF2%3B%22%20d%3D%22M16%2C8H9.2V7.2H8.4V0.8h0.8V0H16v1.6h-4.5v4.8H13V4.8h-0.8V3.2H16V8z%22%3E%3C%2Fpath%3E%20%3C%2Fg%3E%20%3C%2Fsvg%3E",
  "vip": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2032%2032%22%3E%20%3Cpath%20d%3D%22M30%200C31.1046%200%2032%200.895431%2032%202V30C32%2031.1046%2031.1046%2032%2030%2032H2C0.895431%2032%200%2031.1046%200%2030V2C0%200.895431%200%200%202%200H30Z%22%20fill%3D%22%23f6a500%22%2F%3E%20%3Cpath%20d%3D%22M15.9648%205C15.7748%205.00005%2015.588%205.05204%2015.4238%205.15039C15.2596%205.24878%2015.124%205.39057%2015.0303%205.56055L9.82812%2015.0176L3.55078%2011.8906C3.36913%2011.7985%203.16534%2011.7607%202.96387%2011.7822C2.76241%2011.8038%202.57048%2011.8842%202.41113%2012.0127C2.25235%2012.1408%202.13185%2012.3126%202.06348%2012.5078C1.99511%2012.7031%201.98143%2012.9144%202.02441%2013.1172L4.58301%2025.127C4.63544%2025.3782%204.77165%2025.6034%204.96777%2025.7627C5.16376%2025.9217%205.40762%2026.0056%205.65723%2026H26.251C26.5009%2026.0057%2026.7453%2025.9219%2026.9414%2025.7627C27.1376%2025.6034%2027.2737%2025.3782%2027.3262%2025.127L29.9697%2013.1172C30.0187%2012.9103%2030.0086%2012.6932%2029.9404%2012.4922C29.8722%2012.2912%2029.7485%2012.1151%2029.585%2011.9844C29.4215%2011.8537%2029.2249%2011.7743%2029.0186%2011.7559C28.8122%2011.7374%2028.6049%2011.7802%2028.4219%2011.8799L22.1025%2015.0283L16.9004%205.56055C16.8066%205.39054%2016.6701%205.24878%2016.5059%205.15039C16.3416%205.05207%2016.1549%205%2015.9648%205Z%22%20fill%3D%22black%22%2F%3E%20%3C%2Fsvg%3E%20",
  "staff": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20version%3D%221.1%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%3E%20%3Cpath%20fill-rule%3D%22evenodd%22%20clip-rule%3D%22evenodd%22%20d%3D%22M2.07324%201.33331H6.51991V4.29331H7.99991V2.81331H9.47991V1.33331H13.9266V5.77998H12.4466V7.25998H10.9599V8.73998H12.4466V10.22H13.9266V14.6666H9.47991V13.1866H7.99991V11.7066H6.51991V14.6666H2.07324V1.33331Z%22%20fill%3D%22url(%23badge-verified-gradient)%22%3E%3C%2Fpath%3E%20%3Cdefs%3E%20%3ClinearGradient%20id%3D%22badge-verified-gradient%22%20x1%3D%2233.791%25%22%20y1%3D%2297.416%25%22%20x2%3D%2265.541%25%22%20y2%3D%224.5%25%22%20gradientUnits%3D%22objectBoundingBox%22%3E%20%3Cstop%20stop-color%3D%22%231EFF00%22%3E%3C%2Fstop%3E%20%3Cstop%20offset%3D%220.99%22%20stop-color%3D%22%2300FF8C%22%3E%3C%2Fstop%3E%20%3C%2FlinearGradient%3E%20%3C%2Fdefs%3E%20%3C%2Fsvg%3E",
  "founder": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20version%3D%221.1%22%20x%3D%220px%22%20y%3D%220px%22%20viewBox%3D%220%200%2016%2016%22%20xml%3Aspace%3D%22preserve%22%20width%3D%2216%22%20height%3D%2216%22%3E%20%3ClinearGradient%20id%3D%22badge-founder-gradient%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%227.874%22%20y1%3D%2220.2333%22%20x2%3D%228.1274%22%20y2%3D%22-0.3467%22%20gradientTransform%3D%22matrix(1%200%200%20-1%200%2018)%22%3E%20%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%20rgb(255%2C%20201%2C%200)%3B%22%3E%3C%2Fstop%3E%20%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%20rgb(255%2C%20149%2C%200)%3B%22%3E%3C%2Fstop%3E%20%3C%2FlinearGradient%3E%20%3Cpath%20d%3D%22%20M14.6%2C4V2.7h-1.3V1.4H12V0H4v1.4H2.7v1.3H1.3V4H0v8h1.3v1.3h1.4v1.3H4V16h8v-1.4h1.3v-1.3h1.3V12H16V4H14.6z%20M9.9%2C12.9H6.7V6.4H4.5%20V5.2h1V4.1h1v-1h3.4V12.9z%22%20style%3D%22fill-rule%3A%20evenodd%3B%20clip-rule%3A%20evenodd%3B%20fill%3A%20url(%26quot%3B%23badge-founder-gradient%26quot%3B)%3B%22%3E%3C%2Fpath%3E%20%3C%2Fsvg%3E",
  "verified": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20version%3D%221.1%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%3E%20%3Cpath%20d%3D%22M14.72%207.00003V6.01336H15.64V4.12003H14.6733V3.16003H9.97332V1.2667H8.96665V0.280029H7.03332V1.2667H6.03332V3.16003H1.32665V4.12003H0.359985V6.01336H1.28665V7.00003H2.23332V9.0067H1.28665V9.99336H0.359985V11.8867H1.32665V12.8467H6.03332V14.74H7.03332V15.7267H8.96665V14.74H9.97332V12.8467H14.6733V11.8867H15.64V9.99336H14.72V9.0067H13.7733V7.00003H14.72ZM12.5%206.59336H11.44V7.66003H10.3733V8.72003H9.31332V9.7867H8.24665V10.8467L7.09332%2010.9V11.8H6.02665V10.8467H5.05999V9.7867H3.99332V7.66003H6.11999V8.72003H7.18665V7.66003H8.24665V6.59336H9.31332V5.53336H10.3733V4.4667H12.5V6.59336Z%22%20fill%3D%22url(%23badge-verified-gradient)%22%3E%3C%2Fpath%3E%20%3Cdefs%3E%20%3ClinearGradient%20id%3D%22badge-verified-gradient%22%20x1%3D%2225.333%25%22%20y1%3D%2299.375%25%22%20x2%3D%2273.541%25%22%20y2%3D%222.917%25%22%20gradientUnits%3D%22objectBoundingBox%22%3E%20%3Cstop%20stop-color%3D%22%231EFF00%22%3E%3C%2Fstop%3E%20%3Cstop%20offset%3D%220.99%22%20stop-color%3D%22%2300FF8C%22%3E%3C%2Fstop%3E%20%3C%2FlinearGradient%3E%20%3C%2Fdefs%3E%20%3C%2Fsvg%3E",
  "moderator": "data:image/svg+xml,%3Csvg%20viewBox%3D%220%200%2032%2032%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%20%3Cg%20clip-path%3D%22url(%23clip0_817_50667)%22%3E%20%3Cpath%20d%3D%22M30%200C31.1046%200%2032%200.895431%2032%202V30C32%2031.1046%2031.1046%2032%2030%2032H2C0.895431%2032%200%2031.1046%200%2030V2C0%200.895431%200.895431%200%202%200H30ZM16.2197%202.99316C15.8292%202.60266%2015.1962%202.60265%2014.8057%202.99316L8.36328%209.43555C7.97294%209.82608%207.97284%2010.4591%208.36328%2010.8496L10.0918%2012.5781C10.4823%2012.9686%2011.1153%2012.9685%2011.5059%2012.5781L11.585%2012.499L13.9414%2014.8564L3.57129%2025.2275C2.70357%2026.0954%202.7035%2027.5023%203.57129%2028.3701C4.43911%2029.2376%205.84612%2029.2377%206.71387%2028.3701L17.084%2017.999L19.4414%2020.3564L19.3633%2020.4346C18.9728%2020.8251%2018.9728%2021.4581%2019.3633%2021.8486L21.0918%2023.5771C21.4823%2023.9676%2022.1154%2023.9676%2022.5059%2023.5771L28.9482%2017.1348C29.3386%2016.7443%2029.3386%2016.1112%2028.9482%2015.7207L27.2197%2013.9922C26.8293%2013.6017%2026.1962%2013.6018%2025.8057%2013.9922L25.7266%2014.0703L23.3701%2011.7139C24.2377%2010.8461%2024.2376%209.4391%2023.3701%208.57129C22.5023%207.7035%2021.0954%207.70357%2020.2275%208.57129L17.8701%206.21387L17.9482%206.13574C18.3388%205.74522%2018.3388%205.11221%2017.9482%204.72168L16.2197%202.99316Z%22%20fill%3D%22url(%23paint0_linear_817_50667)%22%2F%3E%20%3Cpath%20d%3D%22M30%200C31.1046%200%2032%200.895431%2032%202V30C32%2031.1046%2031.1046%2032%2030%2032H2C0.895431%2032%200%2031.1046%200%2030V2C0%200.895431%200.895431%200%202%200H30ZM16.2197%202.99316C15.8292%202.60266%2015.1962%202.60265%2014.8057%202.99316L8.36328%209.43555C7.97294%209.82608%207.97284%2010.4591%208.36328%2010.8496L10.0918%2012.5781C10.4823%2012.9686%2011.1153%2012.9685%2011.5059%2012.5781L11.585%2012.499L13.9414%2014.8564L3.57129%2025.2275C2.70357%2026.0954%202.7035%2027.5023%203.57129%2028.3701C4.43911%2029.2376%205.84612%2029.2377%206.71387%2028.3701L17.084%2017.999L19.4414%2020.3564L19.3633%2020.4346C18.9728%2020.8251%2018.9728%2021.4581%2019.3633%2021.8486L21.0918%2023.5771C21.4823%2023.9676%2022.1154%2023.9676%2022.5059%2023.5771L28.9482%2017.1348C29.3386%2016.7443%2029.3386%2016.1112%2028.9482%2015.7207L27.2197%2013.9922C26.8293%2013.6017%2026.1962%2013.6018%2025.8057%2013.9922L25.7266%2014.0703L23.3701%2011.7139C24.2377%2010.8461%2024.2376%209.4391%2023.3701%208.57129C22.5023%207.7035%2021.0954%207.70357%2020.2275%208.57129L17.8701%206.21387L17.9482%206.13574C18.3388%205.74522%2018.3388%205.11221%2017.9482%204.72168L16.2197%202.99316Z%22%20fill%3D%22url(%23paint1_linear_817_50667)%22%2F%3E%20%3Cpath%20d%3D%22M30%200C31.1046%200%2032%200.895431%2032%202V30C32%2031.1046%2031.1046%2032%2030%2032H2C0.895431%2032%200%2031.1046%200%2030V2C0%200.895431%200.895431%200%202%200H30ZM16.2197%202.99316C15.8292%202.60266%2015.1962%202.60265%2014.8057%202.99316L8.36328%209.43555C7.97294%209.82608%207.97284%2010.4591%208.36328%2010.8496L10.0918%2012.5781C10.4823%2012.9686%2011.1153%2012.9685%2011.5059%2012.5781L11.585%2012.499L13.9414%2014.8564L3.57129%2025.2275C2.70357%2026.0954%202.7035%2027.5023%203.57129%2028.3701C4.43911%2029.2376%205.84612%2029.2377%206.71387%2028.3701L17.084%2017.999L19.4414%2020.3564L19.3633%2020.4346C18.9728%2020.8251%2018.9728%2021.4581%2019.3633%2021.8486L21.0918%2023.5771C21.4823%2023.9676%2022.1154%2023.9676%2022.5059%2023.5771L28.9482%2017.1348C29.3386%2016.7443%2029.3386%2016.1112%2028.9482%2015.7207L27.2197%2013.9922C26.8293%2013.6017%2026.1962%2013.6018%2025.8057%2013.9922L25.7266%2014.0703L23.3701%2011.7139C24.2377%2010.8461%2024.2376%209.4391%2023.3701%208.57129C22.5023%207.7035%2021.0954%207.70357%2020.2275%208.57129L17.8701%206.21387L17.9482%206.13574C18.3388%205.74522%2018.3388%205.11221%2017.9482%204.72168L16.2197%202.99316Z%22%20fill%3D%22url(%23paint2_linear_817_50667)%22%2F%3E%20%3C%2Fg%3E%20%3Cdefs%3E%20%3ClinearGradient%20id%3D%22paint0_linear_817_50667%22%20x1%3D%2218.8102%22%20y1%3D%22-12.7222%22%20x2%3D%222.88536%22%20y2%3D%2239.1063%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%20%3Cstop%20stop-color%3D%22%23FF6A4A%22%2F%3E%20%3Cstop%20offset%3D%221%22%20stop-color%3D%22%23C70C00%22%2F%3E%20%3C%2FlinearGradient%3E%20%3ClinearGradient%20id%3D%22paint1_linear_817_50667%22%20x1%3D%2215.7467%22%20y1%3D%22-4.75575%22%20x2%3D%2216.321%22%20y2%3D%2239.0672%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%20%3Cstop%20stop-color%3D%22%23FFC900%22%2F%3E%20%3Cstop%20offset%3D%220.99%22%20stop-color%3D%22%23FF9500%22%2F%3E%20%3C%2FlinearGradient%3E%20%3ClinearGradient%20id%3D%22paint2_linear_817_50667%22%20x1%3D%22-14.9543%22%20y1%3D%2246.9544%22%20x2%3D%2232.0001%22%20y2%3D%22-0.000509222%22%20gradientUnits%3D%22userSpaceOnUse%22%3E%20%3Cstop%20stop-color%3D%22%230095FF%22%2F%3E%20%3Cstop%20offset%3D%220.99%22%20stop-color%3D%22%2300C7FF%22%2F%3E%20%3C%2FlinearGradient%3E%20%3CclipPath%20id%3D%22clip0_817_50667%22%3E%20%3Crect%20width%3D%2232%22%20height%3D%2232%22%20fill%3D%22white%22%2F%3E%20%3C%2FclipPath%3E%20%3C%2Fdefs%3E%20%3C%2Fsvg%3E%20",
  "subscriber": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20version%3D%221.1%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%3E%20%3Cg%3E%20%3ClinearGradient%20id%3D%22badge-subscriber-gradient-1%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%22-2.386%22%20y1%3D%22-151.2764%22%20x2%3D%2242.2073%22%20y2%3D%22-240.4697%22%20gradientTransform%3D%22matrix(1%200%200%20-1%200%20-164)%22%3E%20%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%23E1FF00%3B%22%3E%3C%2Fstop%3E%20%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%232AA300%3B%22%3E%3C%2Fstop%3E%20%3C%2FlinearGradient%3E%20%3Cpath%20style%3D%22fill%3Aurl(%23badge-subscriber-gradient-1)%3B%22%20d%3D%22M14.8%2C7.3V6.1h-2.4V4.9H11V3.7H9.9V1.2H8.7V0H7.3v1.2H6.1v2.5H5v1.2H3.7v1.3H1.2v1.2H0v1.4%20h1.2V10h2.4v1.3H5v1.2h1.2V15h1.2v1h1.3v-1.2h1.2v-2.5H11v-1.2h1.3V9.9h2.4V8.7H16V7.3H14.8z%22%3E%3C%2Fpath%3E%20%3ClinearGradient%20id%3D%22badge-subscriber-gradient-2%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%22-5.3836%22%20y1%3D%22-158.3055%22%20x2%3D%2214.9276%22%20y2%3D%22-189.0962%22%20gradientTransform%3D%22matrix(1%200%200%20-1%200%20-164)%22%3E%20%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%23E1FF00%3B%22%3E%3C%2Fstop%3E%20%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%232AA300%3B%22%3E%3C%2Fstop%3E%20%3C%2FlinearGradient%3E%20%3Cpath%20style%3D%22fill%3Aurl(%23badge-subscriber-gradient-2)%3B%22%20d%3D%22M7.3%2C7.3v7.5H6.1v-2.5H5v-1.2H3.7V9.9H1.2%20V8.7H0V7.3H7.3z%22%3E%3C%2Fpath%3E%20%3ClinearGradient%20id%3D%22badge-subscriber-gradient-3%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%223.65%22%20y1%3D%22-160.7004%22%20x2%3D%223.65%22%20y2%3D%22-184.1244%22%20gradientTransform%3D%22matrix(1%200%200%20-1%200%20-164)%22%3E%20%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%23E1FF00%3B%22%3E%3C%2Fstop%3E%20%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%232AA300%3B%22%3E%3C%2Fstop%3E%20%3C%2FlinearGradient%3E%20%3Cpath%20style%3D%22fill%3Aurl(%23badge-subscriber-gradient-3)%3B%22%20d%3D%22M7.3%2C7.3v7.5H6.1v-2.5H5v-1.2H3.7V9.9H1.2%20V8.7H0V7.3H7.3z%22%3E%3C%2Fpath%3E%20%3ClinearGradient%20id%3D%22badge-subscriber-gradient-4%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%2222.9659%22%20y1%3D%22-167.65%22%20x2%3D%22-5.3142%22%20y2%3D%22-167.65%22%20gradientTransform%3D%22matrix(1%200%200%20-1%200%20-164)%22%3E%20%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%23E1FF00%3B%22%3E%3C%2Fstop%3E%20%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%232AA300%3B%22%3E%3C%2Fstop%3E%20%3C%2FlinearGradient%3E%20%3Cpath%20style%3D%22fill%3Aurl(%23badge-subscriber-gradient-4)%3B%22%20d%3D%22M8.7%2C0v7.3H1.2V6.1h2.4V4.9H5V3.7h1.2V1.2%20h1.2V0H8.7z%22%3E%3C%2Fpath%3E%20%3ClinearGradient%20id%3D%22badge-subscriber-gradient-5%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%2212.35%22%20y1%3D%22-187.6089%22%20x2%3D%2212.35%22%20y2%3D%22-161.5965%22%20gradientTransform%3D%22matrix(1%200%200%20-1%200%20-164)%22%3E%20%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%23E1FF00%3B%22%3E%3C%2Fstop%3E%20%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%232AA300%3B%22%3E%3C%2Fstop%3E%20%3C%2FlinearGradient%3E%20%3Cpath%20style%3D%22fill%3Aurl(%23badge-subscriber-gradient-5)%3B%22%20d%3D%22M8.7%2C8.7V1.2h1.2v2.5H11v1.2h1.3v1.3h2.4%20v1.2H16v1.4L8.7%2C8.7L8.7%2C8.7z%22%3E%3C%2Fpath%3E%20%3ClinearGradient%20id%3D%22badge-subscriber-gradient-6%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%22-6.5494%22%20y1%3D%22-176.35%22%20x2%3D%2221.3285%22%20y2%3D%22-176.35%22%20gradientTransform%3D%22matrix(1%200%200%20-1%200%20-164)%22%3E%20%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%23E1FF00%3B%22%3E%3C%2Fstop%3E%20%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%232AA300%3B%22%3E%3C%2Fstop%3E%20%3C%2FlinearGradient%3E%20%3Cpath%20style%3D%22fill%3Aurl(%23badge-subscriber-gradient-6)%3B%22%20d%3D%22M7.3%2C16V8.7h7.4v1.2h-2.4v1.3H11v1.2H9.9%20v2.5H8.7V16H7.3z%22%3E%3C%2Fpath%3E%20%3ClinearGradient%20id%3D%22badge-subscriber-gradient-7%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%226.72%22%20y1%3D%22-169.44%22%20x2%3D%2212.2267%22%20y2%3D%22-180.4533%22%20gradientTransform%3D%22matrix(1%200%200%20-1%200%20-164)%22%3E%20%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%23E1FF00%3B%22%3E%3C%2Fstop%3E%20%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%232AA300%3B%22%3E%3C%2Fstop%3E%20%3C%2FlinearGradient%3E%20%3Cpath%20style%3D%22fill%3Aurl(%23badge-subscriber-gradient-7)%3B%22%20d%3D%22M8.7%2C7.3H7.3v1.4h1.3L8.7%2C7.3L8.7%2C7.3z%22%3E%3C%2Fpath%3E%20%3C%2Fg%3E%20%3C%2Fsvg%3E",
  "broadcaster": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20version%3D%221.1%22%20x%3D%220px%22%20y%3D%220px%22%20viewBox%3D%220%200%2016%2016%22%20xml%3Aspace%3D%22preserve%22%20width%3D%2216%22%20height%3D%2216%22%3E%20%3Cg%20id%3D%22Badge_Chat_host%22%3E%3ClinearGradient%20id%3D%22badge-host-gradient-1%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%224%22%20y1%3D%22180.5864%22%20x2%3D%224%22%20y2%3D%22200.6666%22%20gradientTransform%3D%22matrix(1%200%200%201%200%20-182)%22%3E%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%23FF1CD2%3B%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%23B20DFF%3B%22%3E%3C%2Fstop%3E%3C%2FlinearGradient%3E%3Crect%20x%3D%223.2%22%20y%3D%229.6%22%20style%3D%22fill%3Aurl(%23badge-host-gradient-1)%3B%22%20width%3D%221.6%22%20height%3D%221.6%22%3E%3C%2Frect%3E%3ClinearGradient%20id%3D%22badge-host-gradient-2%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%228%22%20y1%3D%22180.5864%22%20x2%3D%228%22%20y2%3D%22200.6666%22%20gradientTransform%3D%22matrix(1%200%200%201%200%20-182)%22%3E%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%23FF1CD2%3B%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%23B20DFF%3B%22%3E%3C%2Fstop%3E%3C%2FlinearGradient%3E%3Cpolygon%20style%3D%22fill%3Aurl(%23badge-host-gradient-2)%3B%22%20points%3D%226.4%2C9.6%209.6%2C9.6%209.6%2C8%2011.2%2C8%2011.2%2C1.6%209.6%2C1.6%209.6%2C0%206.4%2C0%206.4%2C1.6%204.8%2C1.6%204.8%2C8%206.4%2C8%20%22%3E%3C%2Fpolygon%3E%3ClinearGradient%20id%3D%22badge-host-gradient-3%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%222.4%22%20y1%3D%22180.5864%22%20x2%3D%222.4%22%20y2%3D%22200.6666%22%20gradientTransform%3D%22matrix(1%200%200%201%200%20-182)%22%3E%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%23FF1CD2%3B%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%23B20DFF%3B%22%3E%3C%2Fstop%3E%3C%2FlinearGradient%3E%3Crect%20x%3D%221.6%22%20y%3D%226.4%22%20style%3D%22fill%3Aurl(%23badge-host-gradient-3)%3B%22%20width%3D%221.6%22%20height%3D%223.2%22%3E%3C%2Frect%3E%3ClinearGradient%20id%3D%22badge-host-gradient-4%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%2212%22%20y1%3D%22180.5864%22%20x2%3D%2212%22%20y2%3D%22200.6666%22%20gradientTransform%3D%22matrix(1%200%200%201%200%20-182)%22%3E%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%23FF1CD2%3B%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%23B20DFF%3B%22%3E%3C%2Fstop%3E%3C%2FlinearGradient%3E%3Crect%20x%3D%2211.2%22%20y%3D%229.6%22%20style%3D%22fill%3Aurl(%23badge-host-gradient-4)%3B%22%20width%3D%221.6%22%20height%3D%221.6%22%3E%3C%2Frect%3E%3ClinearGradient%20id%3D%22badge-host-gradient-5%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%228%22%20y1%3D%22180.5864%22%20x2%3D%228%22%20y2%3D%22200.6666%22%20gradientTransform%3D%22matrix(1%200%200%201%200%20-182)%22%3E%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%23FF1CD2%3B%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%23B20DFF%3B%22%3E%3C%2Fstop%3E%3C%2FlinearGradient%3E%3Cpolygon%20style%3D%22fill%3Aurl(%23badge-host-gradient-5)%3B%22%20points%3D%224.8%2C12.8%206.4%2C12.8%206.4%2C14.4%204.8%2C14.4%204.8%2C16%2011.2%2C16%2011.2%2C14.4%209.6%2C14.4%209.6%2C12.8%2011.2%2C12.8%2011.2%2C11.2%204.8%2C11.2%20%22%3E%3C%2Fpolygon%3E%3ClinearGradient%20id%3D%22badge-host-gradient-6%22%20gradientUnits%3D%22userSpaceOnUse%22%20x1%3D%2213.6%22%20y1%3D%22180.5864%22%20x2%3D%2213.6%22%20y2%3D%22200.6666%22%20gradientTransform%3D%22matrix(1%200%200%201%200%20-182)%22%3E%3Cstop%20offset%3D%220%22%20style%3D%22stop-color%3A%23FF1CD2%3B%22%3E%3C%2Fstop%3E%3Cstop%20offset%3D%220.99%22%20style%3D%22stop-color%3A%23B20DFF%3B%22%3E%3C%2Fstop%3E%3C%2FlinearGradient%3E%3Crect%20x%3D%2212.8%22%20y%3D%226.4%22%20style%3D%22fill%3Aurl(%23badge-host-gradient-6)%3B%22%20width%3D%221.6%22%20height%3D%223.2%22%3E%3C%2Frect%3E%3C%2Fg%3E%20%3C%2Fsvg%3E",
  "sub_gifter": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20version%3D%221.1%22%20width%3D%2216%22%20height%3D%2216%22%20viewBox%3D%220%200%2016%2016%22%20fill%3D%22none%22%3E%20%3Cg%20clip-path%3D%22url(%23clip0_301_17810)%22%3E%20%3Cpath%20d%3D%22M7.99999%209.14999V6.62499L0.484985%203.35999V6.34499L1.15499%206.63499V12.73L7.99999%2015.995V9.14999Z%22%20fill%3D%22%230269D4%22%3E%3C%2Fpath%3E%20%3Cpath%20d%3D%22M8.00003%2010.735V9.61501L1.15503%206.63501V7.70501L8.00003%2010.735Z%22%20fill%3D%22%230269D4%22%3E%3C%2Fpath%3E%20%3Cpath%20d%3D%22M15.515%203.355V6.345L14.85%206.64V12.73L12.705%2013.755L11.185%2014.48L8.00499%2015.995V6.715L4.81999%205.295H4.81499L3.29499%204.61L0.484985%203.355L3.66999%201.935L3.67999%201.93L5.09499%201.3L8.00499%200L10.905%201.3L12.32%201.925L12.33%201.935L15.515%203.355Z%22%20fill%3D%22%2304D0FF%22%3E%3C%2Fpath%3E%20%3Cpath%20d%3D%22M14.845%206.63501V7.70501L8%2010.735V9.61501L14.845%206.63501Z%22%20fill%3D%22%230269D4%22%3E%3C%2Fpath%3E%20%3C%2Fg%3E%20%3Cdefs%3E%20%3CclipPath%20id%3D%22clip0_301_17810%22%3E%20%3Crect%20width%3D%2216%22%20height%3D%2216%22%20fill%3D%22white%22%3E%3C%2Frect%3E%20%3C%2FclipPath%3E%20%3C%2Fdefs%3E%20%3C%2Fsvg%3E"
};

function badgeImages(sender: { identity?: { badges?: Badge[]; badges_v2?: Badge[] }; badges_v2?: Badge[] }) {
  const modern = sender.identity?.badges_v2 ?? sender.badges_v2;
  const personal = Array.isArray(modern) ? modern : [];
  const roles = sender.identity?.badges;
  const types = new Set(personal.flatMap(b => [b?.badge_type, b?.type, b?.name])
    .filter(Boolean).map(value => String(value).toLowerCase().replace(/[- ]/g, '_')));
  const missing = Array.isArray(roles) ? roles.filter(b =>
    b && !types.has(String(b.type || '').toLowerCase().replace(/[- ]/g, '_'))
  ) : [];
  const badges = [...missing, ...personal];
  return badges.filter(b => b && b.selected !== false && b.active !== false)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .flatMap(b => {
      const type = String(b.badge_type || b.type || b.name || '').toLowerCase().replace(/[- ]/g, '_');
      const key = type === 'sub' ? 'subscriber' : type === 'mod' ? 'moderator' : type;
      const fallback = Object.prototype.hasOwnProperty.call(icons, key) ? icons[key] : '';
      const url = b.image_url;
      const src = typeof url === 'string' && /^https:\/\/(?:[a-z0-9-]+\.)*(?:kick\.com|kickcdn\.com)\//i.test(url) ? url : fallback;
      return src ? [{ src, fallback, label: String(b.text || b.name || type) }] : [];
    });
}

const skins: Record<string, React.CSSProperties> = {
  dark: { background: 'rgba(11,14,20,.90)', borderColor: '#ffffff1a' },
  light: { background: 'rgba(255,255,255,.92)', color: '#0f172a', borderColor: '#0001' },
  neon: { background: '#071a16ed', borderColor: '#51fa9b', boxShadow: 'inset 0 0 16px #20ff9026', borderRadius: 6 },
  aurora: { background: 'linear-gradient(112deg,#302174ed,#143958ec 65%,#095654e6)', borderColor: '#a5f3fc66', borderRadius: '20px 20px 20px 4px' },
  sunset: { background: 'linear-gradient(105deg,#56153bef,#942d3bf2 65%,#aa481ef0)', borderLeft: '4px solid #ffc480', borderRadius: '3px 14px 14px 3px' },
  arcade: { background: '#1e1038f5', border: '2px solid #f472d0', boxShadow: 'inset -4px -4px #693296', borderRadius: 0, fontFamily: 'monospace' },
  glass: { background: 'linear-gradient(135deg,#dbeafe44,#17255466)', borderColor: '#fff6', textShadow: '0 1px 3px #000', backdropFilter: 'blur(14px)' },
  minimal: { background: 'transparent', border: 0, boxShadow: 'none', padding: '2px 4px', textShadow: '0 1px 3px #000, 0 0 5px #000' },
};

const moves = new Map([
  ['left', 'translateX(-105%)'], ['right', 'translateX(105%)'],
  ['top', 'translateY(-110%)'], ['bottom', 'translateY(110%)'],
  ['zoom', 'scale(.65)'], ['fade', 'none'],
]);
const motionCSS = Array.from(moves, ([name, transform]) =>
  `@keyframes sw-in-${name}{from{opacity:0;transform:${transform}}to{opacity:1;transform:none}}
   @keyframes sw-out-${name}{from{opacity:1;transform:none}to{opacity:0;transform:${transform}}}`
).join('\n') + '@keyframes sw-out-none{to{opacity:0}}';
function motion(value: string) {
  return moves.has(value) || value === 'none' ? value : 'fade';
}

export default function ChatOverlayWidget({ searchParams }: { searchParams: Record<string, any> }) {
  const channel = kickSlug(searchParams.channel ?? 'itsfatih');
  const theme = searchParams?.theme || 'dark';
  const fontSize = searchParams?.font_size || '14';
  const showBadges = searchParams?.show_badges !== 'false';

  const [messages, setMessages] = useState<Message[]>([]);
  useEffect(() => setMessages([]), [channel]);
  const statusText = useKickChat(channel, (msg) => setMessages((prev) => [...prev.slice(-49), msg]), 5);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const renderMessageContent = (content: string) => {
    if (!content) return '';
    const emoteRegex = /\[emote:(\d+):([a-zA-Z0-9_-]+)\]/g;
    const parts: (string | React.ReactNode)[] = [];
    let lastIdx = 0;
    let match: RegExpExecArray | null;

    while ((match = emoteRegex.exec(content)) !== null) {
      if (match.index > lastIdx) parts.push(content.substring(lastIdx, match.index));
      const emoteId = match[1];
      const emoteName = match[2];
      parts.push(
        <img
          key={`${emoteId}-${match.index}`}
          src={`https://files.kick.com/emotes/${emoteId}/fullsize`}
          alt={emoteName}
          title={emoteName}
          className="inline-block align-middle mx-1 my-0.5 max-h-[1.4em] w-auto select-none object-contain"
          onError={(e) => {
            const el = e.currentTarget as HTMLImageElement;
            if (!el.src.includes('static-files.kick.com'))
              el.src = `https://static-files.kick.com/emotes/${emoteId}/fullsize`;
          }}
        />,
      );
      lastIdx = match.index + match[0].length;
    }
    if (lastIdx < content.length) parts.push(content.substring(lastIdx));
    return parts.length > 0 ? parts : content;
  };
  useEffect(() => {
    const box = chatBottomRef.current?.parentElement;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages]);
  const skin = Object.prototype.hasOwnProperty.call(skins, theme) ? skins[theme] : skins.dark;
  const enter = motion(searchParams.enter);
  const exit = motion(searchParams.exit);
  const seconds = Math.max(1, Math.min(600, Number(searchParams.duration) || 15));
  const auto = searchParams.auto_hide === 'true';
  const animation = [
    enter === 'none' ? '' : `sw-in-${enter} 360ms cubic-bezier(.2,.8,.25,1) backwards`,
    auto ? `sw-out-${exit} ${exit === 'none' ? 1 : 320}ms ease-in ${seconds}s forwards` : '',
  ].filter(Boolean).join(', ') || 'none';
  return (
    <div
      className="w-full h-full flex flex-col justify-end p-4 overflow-hidden bg-transparent select-none font-sans"
      style={{ fontSize: `${fontSize}px` }}
    >
      <style>{motionCSS}</style>
      {searchParams.preview && (
        <div className="shrink-0 mb-2 flex items-center justify-between gap-2 text-xs">
          <span className="text-emerald-500">{statusText}</span>
          <button type="button" className="shrink-0 rounded-lg bg-emerald-400 px-3 py-1.5 font-bold text-slate-950 hover:bg-emerald-300"
            onClick={() => {
              const sample = { id: crypto.randomUUID(), sender: { username: 'StreamWidget', identity: { color: '#42d8fa', badges: [{ type: 'verified' }] } }, content: '👋 GG!' };
              setMessages(prev => [...prev.slice(-49), sample]);
            }}>
            {searchParams.uiLang === 'tr' ? '+ Test mesajı' : '+ Test message'}
          </button>
        </div>
      )}
      <div className="flex min-h-0 flex-col gap-2 overflow-x-hidden overflow-y-auto no-scrollbar">
        {messages.map((msg, index) => (
          <div
            key={JSON.stringify([msg.id || index, theme, enter, exit, auto, seconds])}
            style={{ ...skin, animation }}
            onAnimationEnd={event => {
              if (auto && event.target === event.currentTarget && event.animationName === 'sw-out-' + exit)
                setMessages(prev => prev.filter(item => item.id !== msg.id));
            }}
            className="flex shrink-0 flex-wrap items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 shadow-md text-white"
          >
            {showBadges && badgeImages(msg.sender).map(({ src, fallback, label }, i) => (
              <img
                key={src + i}
                src={src}
                alt={label}
                title={label}
                referrerPolicy="no-referrer"
                className="shrink-0 object-contain"
                style={{ width: '1.2em', height: '1.2em', marginRight: '-0.15em' }}
                onError={({ currentTarget: img }) => {
                  if (fallback && img.getAttribute('src') !== fallback) img.src = fallback;
                  else img.style.display = 'none';
                }}
              />
            ))}
            <span
              className="font-black flex-shrink-0"
              style={{ color: msg.sender?.identity?.color || '#00e701', textShadow: theme === 'light' ? '0 1px 2px #0009' : undefined }}
            >
              {msg.sender?.username}:
            </span>
            <span className="font-medium break-words leading-relaxed flex-1 min-w-0">
              {renderMessageContent(msg.content)}
            </span>
          </div>
        ))}
        <div ref={chatBottomRef} />
      </div>
    </div>
  );
}
