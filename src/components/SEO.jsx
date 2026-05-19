import React from 'react';
import { Helmet } from 'react-helmet-async';

const SEO = ({ title, description, image, url, type = 'website', jsonLd }) => {
    const siteTitle = title || 'LocketOnion.Shop - Hệ Thống Up Locket Gold Tự Động 24/7';
    const siteDescription = description || 'LocketOnion.Shop - Hệ Thống Up Locket Gold Tự Động Số 1 Việt Nam. Siêu tốc, siêu tiện lợi, hỗ trợ iPhone/iPad & Android. Bảo hành trọn đời.';
    const siteImage = image || 'https://locketonion.shop/og-banner.png';
    const siteUrl = url || window.location.href;

    const defaultJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Locket Onion',
        url: 'https://locketonion.shop',
        description: siteDescription,
        logo: siteImage,
        contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer support',
            availableLanguage: 'Vietnamese',
            url: 'https://zalo.me/0585654965'
        },
    };

    return (
        <Helmet>
            <title>{siteTitle}</title>
            <meta name="description" content={siteDescription} />
            <meta name="keywords" content="locket gold, up gold, up locket, vĩnh viễn, up locket vĩnh viễn,  up locket gold, nâng cấp locket, locket premium, locket onion, mua locket gold, locket ios, locket android, locket vĩnh viễn, onion, onion shop" />
            <link rel="canonical" href={siteUrl} />

            <meta property="og:type" content={type} />
            <meta property="og:url" content={siteUrl} />
            <meta property="og:title" content={siteTitle} />
            <meta property="og:description" content={siteDescription} />
            <meta property="og:image" content={siteImage} />
            <meta property="og:locale" content="vi_VN" />
            <meta property="og:site_name" content="LocketOnion.Shop" />

            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:url" content={siteUrl} />
            <meta name="twitter:title" content={siteTitle} />
            <meta name="twitter:description" content={siteDescription} />
            <meta name="twitter:image" content={siteImage} />

            <meta name="theme-color" content="#EC4899" />

            <script type="application/ld+json">
                {JSON.stringify(jsonLd || defaultJsonLd)}
            </script>
        </Helmet>
    );
};

export default SEO;
