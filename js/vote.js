const reviewForm = document.querySelector("#review-form")
const reviewList = document.querySelector("#user-reviews")
const reviewStatus = document.querySelector("#review-status")
const reviewStorageKey = "travel_reviews"

if (reviewForm && reviewList && reviewStatus) {
    function loadReviews() {
        const storedReviews = localStorage.getItem(reviewStorageKey)
        if (!storedReviews) return []

        const reviews = JSON.parse(storedReviews)
        const hasInvalidReview = !Array.isArray(reviews) || reviews.some(function (review) {
            return !review ||
                typeof review.name !== "string" ||
                typeof review.comment !== "string" ||
                !Number.isInteger(review.rating) ||
                review.rating < 1 ||
                review.rating > 5
        })

        if (hasInvalidReview) {
            throw new Error("Dữ liệu đánh giá không hợp lệ.")
        }

        return reviews
    }

    function createReviewCard(review) {
        const card = document.createElement("article")
        card.className = "card user-review-card"

        const body = document.createElement("div")
        body.className = "card-body"

        const name = document.createElement("h4")
        name.className = "card-title h5"
        name.textContent = review.name

        const rating = document.createElement("p")
        rating.className = "review-stars"
        rating.setAttribute("aria-label", review.rating + " trên 5 sao")
        rating.textContent = "★".repeat(review.rating) + "☆".repeat(5 - review.rating)

        const comment = document.createElement("p")
        comment.className = "card-text user-review-comment"
        comment.textContent = review.comment

        body.append(name, rating, comment)
        card.appendChild(body)
        return card
    }

    let reviews
    try {
        reviews = loadReviews()
        reviews.forEach(function (review) {
            reviewList.appendChild(createReviewCard(review))
        })
    } catch (error) {
        reviewStatus.textContent = "Không thể tải đánh giá đã lưu trên thiết bị này."
        reviewForm.querySelector('button[type="submit"]').disabled = true
    }

    if (reviews) {
        reviewForm.addEventListener("submit", function (event) {
            event.preventDefault()

            if (!reviewForm.reportValidity()) return

            const formData = new FormData(reviewForm)
            const name = formData.get("name").trim()
            const comment = formData.get("comment").trim()
            const rating = Number(formData.get("rating"))

            if (!name || !comment) {
                reviewStatus.textContent = "Vui lòng nhập tên và nhận xét."
                return
            }

            const review = { name, rating, comment }
            const updatedReviews = [review].concat(reviews)

            try {
                localStorage.setItem(reviewStorageKey, JSON.stringify(updatedReviews))
            } catch (error) {
                reviewStatus.textContent = "Không thể lưu đánh giá. Vui lòng thử lại."
                return
            }

            reviews = updatedReviews
            reviewList.prepend(createReviewCard(review))
            reviewForm.reset()
            reviewStatus.textContent = "Cảm ơn bạn đã gửi đánh giá!"
        })
    }
}
