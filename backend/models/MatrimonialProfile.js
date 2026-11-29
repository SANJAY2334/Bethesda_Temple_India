import mongoose from 'mongoose'

const matrimonialProfileSchema = new mongoose.Schema(
  {
    // 1. Personal Information
    fullName: { type: String, required: true, trim: true },
    dob: Date,
    age: Number,
    gender: { type: String, enum: ['Male', 'Female'] },
    maritalStatus: {
      type: String,
      enum: ['Never Married', 'Divorced', 'Widowed'],
      default: 'Never Married',
    },
    height: { type: String, trim: true },
    bloodGroup: { type: String, trim: true },
    currentLocation: { type: String, trim: true },
    nativePlace: { type: String, trim: true },
    profilePhotoUrl: String,

    // 2. Contact Information
    mobileNumber: { type: String, required: true, trim: true },
    whatsappNumber: { type: String, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    residentialAddress: { type: String, trim: true },
    preferredContactPerson: {
      type: String,
      enum: ['Self', 'Father', 'Mother', 'Guardian'],
      default: 'Self',
    },
    contactPersonMobile: { type: String, trim: true },

    // 3. Educational & Professional Details
    highestQualification: { type: String, trim: true },
    collegeUniversity: { type: String, trim: true },
    occupation: { type: String, trim: true },
    companyOrganization: { type: String, trim: true },
    annualIncome: { type: String, trim: true },
    workLocation: { type: String, trim: true },

    // 4. Christian Faith & Church Details
    denomination: {
      type: String,
      enum: ['Baptist', 'CSI', 'Pentecostal', 'Catholic', 'Other'],
    },
    churchName: { type: String, trim: true },
    churchLocation: { type: String, trim: true },
    pastorName: { type: String, trim: true },
    baptismStatus: {
      type: String,
      enum: ['Baptized', 'Not Baptized'],
    },
    baptismDate: Date,
    membershipDuration: { type: String, trim: true },
    spiritualBackground: { type: String, trim: true },

    // 5. Family Background
    fatherName: { type: String, trim: true },
    fatherOccupation: { type: String, trim: true },
    motherName: { type: String, trim: true },
    motherOccupation: { type: String, trim: true },
    siblingsCount: Number,
    brothersCount: Number,
    sistersCount: Number,
    familyNativePlace: { type: String, trim: true },
    familyChurchDenomination: { type: String, trim: true },
    familyBackgroundDescription: { type: String, trim: true },

    // 6. Partner Preferences
    preferredAgeRange: { type: String, trim: true },
    preferredHeight: { type: String, trim: true },
    preferredEducation: { type: String, trim: true },
    preferredOccupation: { type: String, trim: true },
    preferredLocation: { type: String, trim: true },
    preferredDenomination: { type: String, trim: true },
    preferredMaritalStatus: { type: String, trim: true },
    otherExpectations: { type: String, trim: true },

    // 7. About Yourself
    aboutYourself: { type: String, trim: true },
    hobbiesInterests: { type: String, trim: true },
    spiritualValues: { type: String, trim: true },
    marriageExpectations: { type: String, trim: true },
    additionalNotes: { type: String, trim: true },

    // 8. Documents & Declaration
    baptismCertificateUrl: String,
    membershipProofUrl: String,
    identityVerificationUrl: String,
    declarations: {
      accurateInfo: { type: Boolean, required: true },
      consentCollection: { type: Boolean, required: true },
      authorizeSharing: { type: Boolean, required: true },
      privacyUnderstood: { type: Boolean, required: true },
    },

    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    reviewedBy: String,
    reviewedAt: Date,
  },
  {
    timestamps: true,
  },
)

export default mongoose.model('MatrimonialProfile', matrimonialProfileSchema)
