export const NOTE_TYPE_LABELS = {
  GAME: "Игры",
  HOME: "Дом",
  FILMS: "Фильмы",
  WISHLIST: "Список желаний",
  PARENT: "Родители",
  APARTMENT: "Квартира",
  TODO: "Дела",
  PROJECT: "Проекты",
  PLACE: "Места"
};

export const NOTE_TYPE_COLORS = {
  GAME: "#6f8f9a",
  HOME: "#b8895a",
  FILMS: "#8d7aa6",
  WISHLIST: "#c0808c",
  PARENT: "#7e9a7a",
  APARTMENT: "#a8906c",
  TODO: "#536c54",
  PROJECT: "#6a7fa0",
  PLACE: "#95af7f"
};

export function typeLabel(type) {
  return NOTE_TYPE_LABELS[type] ?? type;
}

export function typeColor(type) {
  return NOTE_TYPE_COLORS[type] ?? "#6b6f7b";
}
