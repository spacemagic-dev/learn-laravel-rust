use laravel::config::Section;

/// Cloudflare Web Analytics: cookieless page views. Unset, pages carry no analytics at all.
#[derive(Debug, Clone, Section)]
pub struct Analytics {
    #[env("CLOUDFLARE_ANALYTICS_TOKEN")]
    pub cloudflare_token: Option<String>,
}

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}
