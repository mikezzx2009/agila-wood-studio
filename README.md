# Agila Wood Studio

沉香工作室网站雏形，目标域名为 `agilawoodstudio.com`。

## 本地预览

直接打开 `index.html`，或在项目目录运行 `npx serve .`。

## 功能

首页轮播、系列入口、商品分类、搜索、商品详情及本地购物袋。图片为原创生成的展示素材，商品名称和价格为示例。购物袋保存在浏览器本地，尚未接入支付、订单或库存系统。

## 部署

仓库包含 GitHub Actions 静态部署流程。先在仓库 Settings → Pages 的 Build and deployment 中将 Source 设为 GitHub Actions，再运行 Deploy static website 工作流。私有仓库使用 Pages 需要支持该功能的 GitHub 套餐。

在 Pages 设置中配置自定义域名 `agilawoodstudio.com`，并在域名 DNS 服务商按 GitHub 官方文档配置根域名及 www 记录。验证域名后启用 HTTPS。Actions 部署方式无需 CNAME 文件。

参考 [GitHub Pages 自定义域名文档](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)。
