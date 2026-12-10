export const COLOR_PALETTES = [
  {
    id: "rose",
    primary: "#DC586D",
    colors: ["#FFBB94", "#FB9590", "#DC586D", "#A33757", "#852E4E", "#4C1D3D"],
  },
  {
    id: "tropical",
    primary: "#09D1C7",
    colors: ["#80EE98", "#46DFB1", "#09D1C7", "#15919B", "#0C6478", "#213A58"],
  },
  {
    id: "royal",
    primary: "#4165D5",
    colors: ["#293855", "#4165D5", "#F1AC20", "#C3E8C9"],
  },
  {
    id: "forest",
    primary: "#4DA674",
    colors: ["#023336", "#4DA674", "#C1E6BA", "#EAF8E7"],
  },
  {
    id: "sage",
    primary: "#88976C",
    colors: ["#E7F5DC", "#CFE1B9", "#B6C99B", "#98A77C", "#88976C", "#728156"],
  },
  {
    id: "summer",
    primary: "#50ADBF",
    colors: ["#50ADBF", "#19384A", "#E76168", "#FDDA76"],
  },
  {
    id: "vibrant",
    primary: "#F04770",
    colors: ["#F04770", "#F78C6A", "#FFD167", "#06D7A0", "#108AB1", "#073A4B"],
  },
  {
    id: "earth",
    primary: "#A36361",
    colors: ["#9EABA2", "#BDD1C5", "#ECCC8C", "#EBB298", "#D3A29D", "#A36361"],
  },
  {
    id: "lavender",
    primary: "#C8A8E9",
    colors: ["#F4E7FB", "#F2DDDC", "#F6BCBA", "#E3AADD", "#C8A8E9", "#C3C7F4"],
  },
  {
    id: "mint",
    primary: "#3FC495",
    colors: ["#1B1B1B", "#77ABB6", "#F8B097", "#3FC495"],
  },
  {
    id: "blueberry",
    primary: "#4840A3",
    colors: ["#F9CD6A", "#4840A3", "#9CBBFC", "#D8EFF7"],
  },
  {
    id: "neon",
    primary: "#61CBFF",
    colors: ["#252525", "#61CBFF", "#A56ABD", "#E95354"],
  },
];

export function getPalette(id) {
  return (
    COLOR_PALETTES.find((palette) => palette.id === id) || COLOR_PALETTES[0]
  );
}
