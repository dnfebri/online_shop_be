export function generateRandomNumberWithLeadingZeros(min: number, max: number) {
  const randomNumber = Math.floor(Math.random() * (max - min + 1)) + min;
  const formattedNumber = String(randomNumber).padStart(3, '0');
  return formattedNumber;
}
