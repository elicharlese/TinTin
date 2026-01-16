import 'jest-extended';
declare global {
    namespace jest {
        interface Matchers<R> {
            toBeValidDate(): R;
            toBeValidUUID(): R;
        }
    }
}
//# sourceMappingURL=setupTests.d.ts.map