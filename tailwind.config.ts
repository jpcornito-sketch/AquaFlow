import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: { colors: { aqua: { 50:"#effcff",100:"#d7f7fb",500:"#0891b2",600:"#0e7490",700:"#155e75",900:"#164e63" } } } },
  plugins: []
};
export default config;
