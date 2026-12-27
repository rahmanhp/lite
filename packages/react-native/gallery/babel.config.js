// The example pictures and sounds are on the site only after a release. Until then the gallery takes them from the repo.
const SITE = "https://litedesignsystem.vercel.app/demo";
const REPO = process.env.DEMO_FILES ?? "https://raw.githubusercontent.com/rahmanhp/lite/dev/public/demo";

const demoFiles = () => ({
  visitor: {
    StringLiteral({ node }) {
      if (node.value.startsWith(SITE)) node.value = node.value.replace(SITE, REPO);
    },
    TemplateElement({ node }) {
      if (node.value.raw.startsWith(SITE)) node.value = { raw: node.value.raw.replace(SITE, REPO), cooked: node.value.cooked.replace(SITE, REPO) };
    },
  },
});

module.exports = (api) => {
  api.cache(true);
  return { presets: ["babel-preset-expo"], plugins: [demoFiles] };
};
