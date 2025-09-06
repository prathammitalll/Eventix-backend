import { User } from "../models/user.model.js";
import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js";

const generateAccessAndRefreshToken = asyncHandler(async(userId) => {
    const user = User.findById(userId)
    const accessToken = user.generateAccessToken()
    const refreshToken = user.generateRefreshToken()

    user.refreshToken = refreshToken
    await user.save({ validateBeforeSave: true })

    return { accessToken, refreshToken }
})

const registerUser = asyncHandler(async(req, res) => {
    const { name, username, password, email, phone, college_name, year_of_study, course, bio, social_links } = req.body

    // Check if required fields are present and not empty
    if (!name || !username || !email || !phone || !college_name || !year_of_study || !course) {
        throw new ApiError(400, "All fields are required!")
    }

    // Check if fields are not just whitespace
    if ([name, username, email, phone, college_name, year_of_study, course].some((field) => 
        typeof field === 'string' && field.trim() === ""
    )) {
        throw new ApiError(400, "Fields cannot be empty!")
    }

    const existedUser = await User.findOne({
        $or: [{username}, {email}]
    })

    if (existedUser) {
        throw new ApiError(409, "User already exists.")
    }

    const avatarLocalPath = req.files?.avatar[0]?.path

    if (!avatarLocalPath) {
        throw new ApiError(400, "Avatar is required")
    }

    const avatar = await uploadOnCloudinary(avatarLocalPath)

    if (!avatar) {
        throw new ApiError(400, "Something went wrong while uploading on cloudinary")
    }

    // phone number
    if (phone.length !== 10) {
        throw new ApiError(400, "Invalid phone number")
    }

    if (phone?.startsWith("+91")) {
        phone = phone.slice(3)
    }
    console.log(phone)
    if (bio && bio.length > 30) {
        throw new ApiError(400, "Bio should be within 30 words")
    }

    const user = await User.create({
        name,
        username,
        email,
        password,
        phone,
        college_name,
        year_of_study,
        course,
        bio,
        social_links
    })

    const createdUser = await User.findById(user._id).select("-password -refreshToken")

    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while registering the user")
    }

    return res
        .status(201)
        .json({status: 201, message: "User registering successfully"})

})

export {
    registerUser
}