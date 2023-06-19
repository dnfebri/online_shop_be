export const removeObjectsByDepth = <T extends Record<string, any>>(
  obj: T,
  depth: number,
): Partial<T> => {
  const result: Partial<T> = {};

  for (const key in obj) {
    const value = obj[key];

    if (typeof value === 'object' && value !== null) {
      if (depth === 1) {
        result[key] = undefined;
      } else {
        result[key] = removeObjectsByDepth(value, depth - 1) as
          | T[keyof T]
          | undefined;
      }
    } else {
      result[key] = value;
    }
  }

  return result;
};
