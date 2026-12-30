static HELLO: &[u8] = b"hello from rust/wasm";

#[no_mangle]
pub extern "C" fn add(a: i32, b: i32) -> i32 {
    a + b
}

#[no_mangle]
pub extern "C" fn hello_ptr() -> *const u8 {
    HELLO.as_ptr()
}

#[no_mangle]
pub extern "C" fn hello_len() -> usize {
    HELLO.len()
}
