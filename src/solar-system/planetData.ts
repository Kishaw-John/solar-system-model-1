export type PlanetKind = "类地行星" | "气态巨行星" | "冰巨星";

export interface PlanetData {
  id: string;
  chineseName: string;
  englishName: string;
  radius: number;
  orbitRadius: number;
  orbitSpeed: number;
  rotationSpeed: number;
  axialTilt: number;
  color: string;
  secondaryColor: string;
  kind: PlanetKind;
  description: string;
}

export const PLANETS: PlanetData[] = [
  {
    id: "mercury",
    chineseName: "水星",
    englishName: "Mercury",
    radius: 0.78,
    orbitRadius: 11,
    orbitSpeed: 0.031,
    rotationSpeed: 0.012,
    axialTilt: 0.01,
    color: "#a99f91",
    secondaryColor: "#6f685f",
    kind: "类地行星",
    description: "最靠近太阳的岩石行星，表面布满撞击坑，昼夜温差极大。"
  },
  {
    id: "venus",
    chineseName: "金星",
    englishName: "Venus",
    radius: 1.12,
    orbitRadius: 16,
    orbitSpeed: 0.024,
    rotationSpeed: -0.006,
    axialTilt: 3.1,
    color: "#d7b16f",
    secondaryColor: "#f2d399",
    kind: "类地行星",
    description: "拥有浓厚大气和强烈温室效应，是夜空中非常明亮的行星。"
  },
  {
    id: "earth",
    chineseName: "地球",
    englishName: "Earth",
    radius: 1.18,
    orbitRadius: 22,
    orbitSpeed: 0.019,
    rotationSpeed: 0.022,
    axialTilt: 0.41,
    color: "#2e8bd8",
    secondaryColor: "#55c27c",
    kind: "类地行星",
    description: "目前已知唯一存在稳定液态水和复杂生命的行星。"
  },
  {
    id: "mars",
    chineseName: "火星",
    englishName: "Mars",
    radius: 0.96,
    orbitRadius: 29,
    orbitSpeed: 0.015,
    rotationSpeed: 0.021,
    axialTilt: 0.44,
    color: "#c76746",
    secondaryColor: "#7b3b2a",
    kind: "类地行星",
    description: "红色岩石行星，拥有峡谷、火山和极冠，是深空探索的重要目标。"
  },
  {
    id: "jupiter",
    chineseName: "木星",
    englishName: "Jupiter",
    radius: 3.9,
    orbitRadius: 43,
    orbitSpeed: 0.0085,
    rotationSpeed: 0.035,
    axialTilt: 0.05,
    color: "#d7b18a",
    secondaryColor: "#8f6048",
    kind: "气态巨行星",
    description: "太阳系最大的行星，拥有明显云带和巨大的风暴系统。"
  },
  {
    id: "saturn",
    chineseName: "土星",
    englishName: "Saturn",
    radius: 3.25,
    orbitRadius: 59,
    orbitSpeed: 0.0065,
    rotationSpeed: 0.031,
    axialTilt: 0.47,
    color: "#d9c38c",
    secondaryColor: "#9d8050",
    kind: "气态巨行星",
    description: "以宽阔明亮的行星环闻名，是最具辨识度的气态巨行星。"
  },
  {
    id: "uranus",
    chineseName: "天王星",
    englishName: "Uranus",
    radius: 2.35,
    orbitRadius: 75,
    orbitSpeed: 0.0046,
    rotationSpeed: 0.024,
    axialTilt: 1.71,
    color: "#8bd4d8",
    secondaryColor: "#d7fbff",
    kind: "冰巨星",
    description: "自转轴几乎横躺，呈现淡蓝绿色，是一颗寒冷的冰巨星。"
  },
  {
    id: "neptune",
    chineseName: "海王星",
    englishName: "Neptune",
    radius: 2.25,
    orbitRadius: 91,
    orbitSpeed: 0.0038,
    rotationSpeed: 0.026,
    axialTilt: 0.49,
    color: "#315fd5",
    secondaryColor: "#7fa7ff",
    kind: "冰巨星",
    description: "最外侧的八大行星，拥有深蓝色外观和高速大气风暴。"
  }
];
