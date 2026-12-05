use laravel::config::Section;

/// The interactive lessons under /learn.
#[derive(Debug, Clone, Section)]
pub struct Lessons {
    /// Whether to serve the lessons. Unset, they run everywhere but production.
    #[env("LESSONS")]
    pub enabled: Option<bool>,
    /// The folder the lessons read the app's source code from. Unset, the folder the app was built in.
    #[env("LESSONS_SOURCE")]
    pub source: Option<String>,
}
