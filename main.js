const imageInput = document.getElementById("imageInput");
const canvas = document.getElementById("canvas");
const result = document.getElementById("result");

imageInput.addEventListener("change", async () => {
    const file = imageInput.files[0];
    if (!file) return;

    const img = new Image();
    img.src = URL.createObjectURL(file);
    await img.decode();

    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    const redMask = [];
    for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r > 160 && g < 100 && b < 100) {
            redMask.push(1);
        } else {
            redMask.push(0);
        }
    }

    const ocr = await Tesseract.recognize(img, "jpn", {
        logger: m => console.log(m)
    });

    const textBlocks = ocr.data.words;

    let qa = [];

    textBlocks.forEach(word => {
        const x = word.bbox.x0;
        const y = word.bbox.y0;

        const idx = (y * canvas.width + x);

        const isRed = redMask[idx] === 1;

        if (isRed) {
            let answer = word.text;
            let question = word.text.replace(word.text, "（何という？）");
            qa.push({ question, answer });
        }
    });

    result.innerHTML = "<h2>一問一答</h2>";
    qa.forEach(qa => {
        result.innerHTML += `
            <div class="qa">
                <p><b>Q:</b> ${qa.question}</p>
                <p><b>A:</b> ${qa.answer}</p>
            </div>
        `;
    });
});
