//! Shared by the typed VM, the call experiment and the standalone heap lab.
// Each consumer uses a different subset of the heap and diagnostics.
use crate::Type;
#[allow(dead_code)]
pub(crate) mod heap;
#[allow(dead_code)]
pub(crate) mod roots;
#[allow(dead_code)]
pub(crate) mod store;
