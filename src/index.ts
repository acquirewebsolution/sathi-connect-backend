export function greet(name: string): string {
  return `Hello, ${name}!`;
}

if (process.argv[2]) {
  console.log(greet(process.argv[2]));
} else {
  console.log('Hello from sathi-connect-backend!');
}
