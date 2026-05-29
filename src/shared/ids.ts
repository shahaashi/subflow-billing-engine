let nextId = 1;

export function createId(prefix: string): string {
  const id = `${prefix}_${nextId.toString().padStart(6, "0")}`;
  nextId += 1;
  return id;
}

export function resetIdsForTests(): void {
  nextId = 1;
}
