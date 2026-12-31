function throwNativeOnly(): never {
  throw new Error("Native-only React Native module was invoked on the web target")
}

export { throwNativeOnly }
export default throwNativeOnly
