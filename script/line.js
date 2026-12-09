function repeatContentRunningText(el, till) {
    const html = el.innerHTML;
    let counter = 0;

    while (el.offsetWidth < till && counter < 100) {
        el.innerHTML += html;
        counter += 1;
    }
}

document.querySelectorAll(".running-text-outer").forEach((el) => {
    const content = el.querySelector(".running-text-content");
    const slider = el.querySelector(".running-text-loop");
    if (!content || !slider) return;

    repeatContentRunningText(content, el.offsetWidth);
    slider.innerHTML = slider.innerHTML + slider.innerHTML;

    const charCount = content.textContent.length;
    const baseSpeedPerChar = 0.05;
    slider.style.animationDuration = `${charCount * baseSpeedPerChar}s`;
});
