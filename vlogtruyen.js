const _source = "VlogTruyen";
const _version = "1.0.5";
const _domain = "https://vlogtruyen58.com"; // Check domain thực tế khi chạy

// Hàm xử lý link (thêm https nếu thiếu)
function getUrl(url) {
    if (!url) return "";
    if (url.indexOf("http") === 0) return url;
    if (url.indexOf("//") === 0) return "https:" + url;
    return _domain + (url.indexOf("/") === 0 ? "" : "/") + url;
}

// === HÀM QUAN TRỌNG: LẤY ẢNH THẬT (Xử lý LazyLoad) ===
function getImg(element) {
    if (!element) return "";
    
    // 1. Ưu tiên lấy ở data-src (nơi chứa ảnh thật)
    let url = element.attr("data-src");
    
    // 2. Nếu không có, tìm tiếp ở data-original (nhiều web dùng cái này)
    if (!url) url = element.attr("data-original");
    
    // 3. Nếu vẫn không có, mới lấy src (trường hợp web không dùng lazyload)
    if (!url) url = element.attr("src");
    
    // 4. Trường hợp đặc biệt: Ảnh nằm trong style background-image
    if (!url) {
        let style = element.attr("style");
        if (style && style.includes("url(")) {
            // Cắt chuỗi để lấy link trong url('...')
            url = style.match(/url\(['"]?([^'"]+)['"]?\)/)[1];
        }
    }
    
    return getUrl(url);
}

// 1. Trang chủ
function home(page) {
    if (!page) page = 1;
    let url = _domain + "/page/" + page;
    if (page === 1) url = _domain;

    let response = fetch(url);
    let doc = response.html();
    let el = doc.select(".story-item");
    
    let data = [];
    el.forEach(e => {
        // Dùng hàm getImg đã viết ở trên
        let cover = getImg(e.select("img").first());
        let link = e.select("a").first().attr("href");
        let name = e.select(".story-title, .title").text().trim();
        let lastChap = e.select(".chapter-title, .chapter").first().text().trim();
        
        data.push({
            name: name,
            link: getUrl(link),
            cover: cover, // Ảnh đã được xử lý
            description: lastChap,
            host: _domain
        });
    });
    return Response.success(data);
}

// 2. Chi tiết truyện
function detail(url) {
    let response = fetch(url);
    let doc = response.html();
    
    let cover = getImg(doc.select(".image-commic-detail img, .manga-info img").first());
    let name = doc.select("h1.title-commic-detail").text().trim();
    let author = doc.select(".people-detail .author").text().trim().replace("Tác giả:", "").trim();
    let description = doc.select(".desc-commic-detail").text().trim();
    
    let genres = [];
    doc.select(".categories-detail a").forEach(e => {
        genres.push({
            title: e.text().trim(),
            input: getUrl(e.attr("href")),
            script: "gen.js"
        });
    });

    return Response.success({
        name: name,
        cover: cover,
        author: author || "Đang cập nhật",
        description: description,
        detail: "Mới nhất: " + doc.select(".list-chapter li a").first().text(),
        genres: genres,
        host: _domain
    });
}

// 3. Danh sách chương
function toc(url) {
    let response = fetch(url);
    let doc = response.html();
    
    let data = [];
    let el = doc.select("#list-chapter li, .list-chapter li");
    
    el.forEach(e => {
        let a = e.select("a").first();
        data.push({
            name: a.text().trim(),
            url: getUrl(a.attr("href")),
            host: _domain
        });
    });
    
    return Response.success(data.reverse());
}

// 4. Nội dung chương (Ảnh truyện)
function chap(url) {
    let response = fetch(url);
    let doc = response.html();
    
    let imgs = [];
    let el = doc.select(".content-chapter img, .chapter-content img");
    
    el.forEach(e => {
        // Sử dụng getImg để đảm bảo lấy đúng link ảnh truyện
        let link = getImg(e);
        // Lọc bớt mấy cái banner quảng cáo nếu có
        if (link && !link.includes("banner") && !link.includes("quangcao")) {
            imgs.push(link);
        }
    });
    
    return Response.success(imgs);
}

// 5. Tìm kiếm
function search(keyword, page) {
    if (!page) page = 1;
    let url = _domain + "/page/" + page + "?s=" + encodeURIComponent(keyword);
    
    let response = fetch(url);
    let doc = response.html();
    let el = doc.select(".story-item");
    
    let data = [];
    el.forEach(e => {
        let cover = getImg(e.select("img").first());
        let link = e.select("a").first().attr("href");
        let name = e.select(".story-title").text().trim();
        let lastChap = e.select(".chapter-title").first().text().trim();
        
        data.push({
            name: name,
            link: getUrl(link),
            cover: cover,
            description: lastChap,
            host: _domain
        });
    });
    return Response.success(data);
}
