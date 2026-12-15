/** Puts the baby's name into sample text such as "Sit {name} on the floor". */
export function fill(text: string, name: string): string {
  return text.replaceAll("{name}", name);
}
