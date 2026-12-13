const login = document.querySelector("#sign-in-form")

login.addEventListener("submit", function(event){
    event.preventDefault()

    let name = document.getElementById("name").value.trim()
    let password = document.getElementById("password").value.trim()

    const usersData = JSON.parse(localStorage.getItem("users")) || []

    const currentUser = usersData.find(
        u => u.name === name && u.password === password
    )

    if (currentUser) {
        localStorage.setItem("current_user", JSON.stringify(currentUser))
        location.href = "../index.html"
    } else {
        alert("Tên đăng nhập hoặc mật khẩu không đúng!")
    }  
})