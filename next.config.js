/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '9000', // Specify the port your MinIO is running on
        pathname: '/internship-files/**', // Be more specific if you can
      },
    ],
  },
};

module.exports = nextConfig;
