describe("test setup", () => {
  test("Jest runs a test", () => {
    expect(1 + 1).toBe(2);
  });

  test("Jest sets NODE_ENV to 'test'", () => {
    expect(process.env.NODE_ENV).toBe("test");
  });
});