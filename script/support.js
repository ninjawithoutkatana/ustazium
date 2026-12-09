function getCurrentDateTime() {
    let now = new Date();
    return now.toLocaleString("kk-KZ");
}
document.getElementById("date").value = getCurrentDateTime();

var quill = new Quill('#editor', {
    theme: 'snow',
    placeholder: 'Сұранысты сипаттаңыз...',
    modules: {
        toolbar: [
            [{
                header: [1, 2, false]
            }],
            ['bold', 'italic', 'underline'],
            ['blockquote', 'code-block'],
            [{
                list: 'ordered'
            }, {
                list: 'bullet'
            }],
            ['link'],
            ['clean']
        ]
    }
});

function containsHTML(str) {
    let htmlRegex = /<\/?[a-z][\s\S]*>/i;
    return htmlRegex.test(str);
}

document.getElementById("organization").addEventListener("input", function(e) {
    this.value = this.value.replace(/[<>]/g, '');
});

document.getElementById("email").addEventListener("input", function(e) {
    this.value = this.value.replace(/[<>]/g, '');
});

document.getElementById("supportForm").addEventListener("submit", function(e) {
    e.preventDefault();

    let email = document.getElementById("email").value.trim();
    let organization = document.getElementById("organization").value.trim();
    let description = quill.root.innerHTML;
    let date = document.getElementById("date").value;

    let emailError = document.getElementById("emailError");
    let orgError = document.getElementById("orgError");

    let hasError = false;

    if (!email || containsHTML(email)) {
        emailError.style.display = "block";
        hasError = true;
    } else {
        emailError.style.display = "none";
    }

    if (!organization || containsHTML(organization)) {
        orgError.style.display = "block";
        hasError = true;
    } else {
        orgError.style.display = "none";
    }

    if (hasError || description.length < 10) {
        if (description.length < 10 && !hasError) {
            alert("Сипаттама тым қысқа (кемінде 10 символ болуы керек)!");
        }
        return;
    }

    let formData = `
            <h3>Қолдау қызметіне сұраныс</h3>
            <p>Құрылған күні: ${date}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Ұйым:</strong> ${organization}</p>
            <h4>Сипаттама:</h4>
            ${description}
        `;

    let mailtoLink = `mailto:diplomatpanda@protonmail.com?subject=Сұраныс&body=${encodeURIComponent(description)}`;
    window.location.href = mailtoLink;

    let blob = new Blob([formData], {
        type: "text/html"
    });
    let link = document.getElementById("downloadLink");
    link.href = URL.createObjectURL(blob);
    link.style.display = "inline-block";

    document.getElementById("successMessage").style.display = "block";

    setTimeout(() => {
        document.getElementById("supportForm").reset();
        document.getElementById("date").value = getCurrentDateTime();
        quill.root.innerHTML = "";
    }, 1000);
});
