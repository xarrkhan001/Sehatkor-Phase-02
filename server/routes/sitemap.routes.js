import express from 'express';
import DoctorService from '../models/DoctorService.js';
import Medicine from '../models/Medicine.js';
import LaboratoryTest from '../models/LaboratoryTest.js';
import ClinicService from '../models/ClinicService.js';
import User from '../models/User.js';

const router = express.Router();

/**
 * @route   GET /api/sitemap.xml
 * @desc    Generate dynamic XML sitemap with all service URLs
 * @access  Public
 */
router.get('/sitemap.xml', async (req, res) => {
  try {
    const baseUrl = 'https://sehatkor.pk';
    const currentDate = new Date().toISOString().split('T')[0];

    // Fetch all services and provider profiles from all provider types
    const [doctorServices, medicines, labTests, clinicServices, providers] = await Promise.all([
      DoctorService.find({}).select('_id updatedAt').lean(),
      Medicine.find({}).select('_id updatedAt').lean(),
      LaboratoryTest.find({}).select('_id updatedAt').lean(),
      ClinicService.find({}).select('_id updatedAt').lean(),
      User.find({
        role: { $in: ['doctor', 'clinic/hospital', 'laboratory', 'pharmacy'] },
        $or: [{ isVerified: true }, { allowedToOperate: true }]
      }).select('_id role updatedAt').lean()
    ]);

    // Collect all service URLs
    const serviceUrls = [];

    // Add doctor services
    doctorServices.forEach(service => {
      if (service._id) {
        serviceUrls.push({
          loc: `${baseUrl}/service/${service._id}`,
          lastmod: service.updatedAt
            ? new Date(service.updatedAt).toISOString().split('T')[0]
            : currentDate,
          changefreq: 'weekly',
          priority: '0.8',
          image: service.image ? {
            loc: service.image.startsWith('http') ? service.image : `${baseUrl}${service.image}`,
            title: service.name
          } : null
        });
      }
    });

    // Add medicines
    medicines.forEach(service => {
      if (service._id) {
        serviceUrls.push({
          loc: `${baseUrl}/service/${service._id}`,
          lastmod: service.updatedAt
            ? new Date(service.updatedAt).toISOString().split('T')[0]
            : currentDate,
          changefreq: 'weekly',
          priority: '0.8',
          image: service.image ? {
            loc: service.image.startsWith('http') ? service.image : `${baseUrl}${service.image}`,
            title: service.name
          } : null
        });
      }
    });

    // Add lab tests
    labTests.forEach(service => {
      if (service._id) {
        serviceUrls.push({
          loc: `${baseUrl}/service/${service._id}`,
          lastmod: service.updatedAt
            ? new Date(service.updatedAt).toISOString().split('T')[0]
            : currentDate,
          changefreq: 'weekly',
          priority: '0.8',
          image: service.image ? {
            loc: service.image.startsWith('http') ? service.image : `${baseUrl}${service.image}`,
            title: service.name
          } : null
        });
      }
    });

    // Add clinic services
    clinicServices.forEach(service => {
      if (service._id) {
        serviceUrls.push({
          loc: `${baseUrl}/service/${service._id}`,
          lastmod: service.updatedAt
            ? new Date(service.updatedAt).toISOString().split('T')[0]
            : currentDate,
          changefreq: 'weekly',
          priority: '0.8',
          image: service.image ? {
            loc: service.image.startsWith('http') ? service.image : `${baseUrl}${service.image}`,
            title: service.name
          } : null
        });
      }
    });

    // Static pages
    const staticPages = [
      { loc: `${baseUrl}/`, lastmod: currentDate, changefreq: 'daily', priority: '1.0' },
      { loc: `${baseUrl}/doctors`, lastmod: currentDate, changefreq: 'daily', priority: '0.9' },
      { loc: `${baseUrl}/pharmacies`, lastmod: currentDate, changefreq: 'daily', priority: '0.9' },
      { loc: `${baseUrl}/labs`, lastmod: currentDate, changefreq: 'daily', priority: '0.9' },
      { loc: `${baseUrl}/hospitals`, lastmod: currentDate, changefreq: 'daily', priority: '0.9' },
      { loc: `${baseUrl}/blog`, lastmod: currentDate, changefreq: 'weekly', priority: '0.8' },
      { loc: `${baseUrl}/urdu`, lastmod: currentDate, changefreq: 'weekly', priority: '0.8' },
      { loc: `${baseUrl}/diseases`, lastmod: currentDate, changefreq: 'weekly', priority: '0.8' },
      { loc: `${baseUrl}/all-diseases`, lastmod: currentDate, changefreq: 'weekly', priority: '0.7' },
      { loc: `${baseUrl}/about`, lastmod: currentDate, changefreq: 'monthly', priority: '0.5' },
      { loc: `${baseUrl}/contact`, lastmod: currentDate, changefreq: 'monthly', priority: '0.5' },
      { loc: `${baseUrl}/faq`, lastmod: currentDate, changefreq: 'monthly', priority: '0.5' },
      { loc: `${baseUrl}/how-it-works`, lastmod: currentDate, changefreq: 'monthly', priority: '0.5' },
      { loc: `${baseUrl}/privacy`, lastmod: currentDate, changefreq: 'monthly', priority: '0.1' },
      { loc: `${baseUrl}/cookies`, lastmod: currentDate, changefreq: 'monthly', priority: '0.1' }
    ];

    // City Pages
    const cities = ["karachi", "lahore", "islamabad", "peshawar", "mardan", "swat", "chitral", "noshera", "swabi", "azad-kashmir"];
    const cityPages = cities.map(city => ({
      loc: `${baseUrl}/${city}`,
      lastmod: currentDate,
      changefreq: 'weekly',
      priority: '0.8'
    }));

    // Disease Pages (from the static list we know)
    const diseasesList = ["dengue", "influenza", "malaria", "covid-19", "hepatitis-a", "typhoid", "diabetes", "hypertension"];
    const diseasePages = diseasesList.map(slug => ({
      loc: `${baseUrl}/diseases/${slug}`,
      lastmod: currentDate,
      changefreq: 'weekly',
      priority: '0.7'
    }));

    // Blog Post Pages (from App.tsx)
    const blogPosts = [
      "how-to-book-doctor-online-pakistan",
      "best-lab-tests-routine-checkup-pakistan",
      "top-10-hospitals-pakistan-2025",
      "dengue-fever-pakistan-complete-guide",
      "diabetes-management-pakistan-complete-guide",
      "heart-disease-pakistan-complete-guide",
      "pregnancy-care-pakistan-complete-guide",
      "child-fever-when-to-see-doctor-pakistan",
      "blood-test-at-home-pakistan-guide"
    ];
    const blogPages = blogPosts.map(slug => ({
      loc: `${baseUrl}/blog/${slug}`,
      lastmod: currentDate,
      changefreq: 'monthly',
      priority: '0.6'
    }));

    // Map provider profiles to sitemap URLs
    const providerUrls = [];
    providers.forEach(p => {
      if (p._id) {
        let priority = '0.8';
        if (p.role === 'clinic/hospital') priority = '0.85';
        else if (p.role === 'laboratory' || p.role === 'pharmacy') priority = '0.75';

        providerUrls.push({
          loc: `${baseUrl}/provider/${p._id}`,
          lastmod: p.updatedAt
            ? new Date(p.updatedAt).toISOString().split('T')[0]
            : currentDate,
          changefreq: 'weekly',
          priority
        });
      }
    });

    // Combine all URLs
    const allUrls = [...staticPages, ...cityPages, ...diseasePages, ...blogPages, ...providerUrls, ...serviceUrls];

    // Generate XML
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n';

    allUrls.forEach(url => {
      xml += '  <url>\n';
      xml += `    <loc>${url.loc}</loc>\n`;
      xml += `    <lastmod>${url.lastmod}</lastmod>\n`;
      xml += `    <changefreq>${url.changefreq}</changefreq>\n`;
      xml += `    <priority>${url.priority}</priority>\n`;

      if (url.image) {
        xml += '    <image:image>\n';
        xml += `      <image:loc>${url.image.loc}</image:loc>\n`;
        xml += `      <image:title>${url.image.title}</image:title>\n`;
        xml += '    </image:image>\n';
      }

      xml += '  </url>\n';
    });

    xml += '</urlset>';

    // Set headers for XML response
    res.header('Content-Type', 'application/xml');
    res.send(xml);

    console.log(`✅ Sitemap generated with ${allUrls.length} URLs (${serviceUrls.length} services + ${providerUrls.length} providers + ${staticPages.length} static pages)`);
  } catch (error) {
    console.error('❌ Error generating sitemap:', error);
    res.status(500).send('Error generating sitemap');
  }
});

/**
 * @route   GET /api/sitemap/stats
 * @desc    Get sitemap statistics (for debugging)
 * @access  Public
 */
router.get('/sitemap/stats', async (req, res) => {
  try {
    const [doctorCount, medicineCount, labTestCount, clinicCount, providerCount] = await Promise.all([
      DoctorService.countDocuments({}),
      Medicine.countDocuments({}),
      LaboratoryTest.countDocuments({}),
      ClinicService.countDocuments({}),
      User.countDocuments({
        role: { $in: ['doctor', 'clinic/hospital', 'laboratory', 'pharmacy'] },
        $or: [{ isVerified: true }, { allowedToOperate: true }]
      })
    ]);

    const totalServices = doctorCount + medicineCount + labTestCount + clinicCount;
    const staticCount = 15;
    const cityCount = 10;
    const diseaseCount = 8;
    const blogCount = 9;
    const totalExtra = staticCount + cityCount + diseaseCount + blogCount;

    res.json({
      services: {
        doctorServices: doctorCount,
        medicines: medicineCount,
        labTests: labTestCount,
        clinicServices: clinicCount,
        total: totalServices
      },
      providers: {
        total: providerCount
      },
      sitemapUrls: {
        staticPages: staticCount,
        cityPages: cityCount,
        diseasePages: diseaseCount,
        blogPages: blogCount,
        providerPages: providerCount,
        servicePages: totalServices,
        total: totalExtra + providerCount + totalServices
      }
    });
  } catch (error) {
    console.error('Error getting sitemap stats:', error);
    res.status(500).json({ error: 'Failed to get sitemap stats' });
  }
});

export default router;
