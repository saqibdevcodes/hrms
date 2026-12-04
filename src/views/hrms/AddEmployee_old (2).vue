<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<template>
  <div
    class="min-h-screen bg-slate-50/50 py-12 text-slate-800 antialiased selection:bg-brand-500/10"
  >
    <div class="mx-auto px-4 sm:px-6 max-w-[1600px]">
      <!-- Top Header -->
      <div
        class="mb-10 text-center sm:text-left sm:flex sm:items-center sm:justify-between border-b border-slate-200 pb-6"
      >
        <div>
          <h1 class="text-2xl font-bold text-slate-900 tracking-tight sm:text-3xl">
            Add New Employee
          </h1>
          <p class="mt-1.5 text-sm text-slate-500">
            Create a new comprehensive profile to onboard team members.
          </p>
        </div>
        <div class="mt-4 sm:mt-0 flex justify-center">
          <span
            class="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 ring-1 ring-inset ring-brand-600/10"
          >
            Step {{ currentStep }} of {{ steps.length }}: {{ steps[currentStep - 1]?.title }}
          </span>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-4 gap-2 items-start">
        <div>
          <!-- Progress Steps (Sidebar Sidebar View for Large Screens) -->
          <div
            class="lg:col-span-1 bg-white lg:bg-transparent p-5 lg:p-0 rounded-md border border-slate-200 lg:border-none shadow-sm lg:shadow-none"
          >
            <nav
              aria-label="Progress"
              class="flex lg:flex-col justify-between lg:justify-start gap-4 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0"
            >
              <div
                v-for="(step, index) in steps"
                :key="index"
                class="flex items-center gap-3 flex-1 lg:flex-initial min-w-[120px] lg:min-w-0"
              >
                <div
                  :class="[
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition-all duration-300',
                    currentStep >= index + 1
                      ? 'border-brand-600 bg-brand-600 text-white shadow-sm ring-4 ring-brand-100'
                      : 'border-slate-300 bg-white text-slate-400',
                  ]"
                >
                  <svg
                    v-if="currentStep > index + 1"
                    class="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2.5"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M4.5 12.75l6 6 9-13.5"
                    />
                  </svg>
                  <span v-else>{{ index + 1 }}</span>
                </div>
                <div class="hidden lg:block text-left">
                  <p
                    :class="[
                      'text-xs font-medium uppercase tracking-wider',
                      currentStep >= index + 1 ? 'text-brand-600 font-semibold' : 'text-slate-400',
                    ]"
                  >
                    Step {{ index + 1 }}
                  </p>
                  <p class="text-sm font-semibold text-slate-700 truncate max-w-[150px]">
                    {{ step.title }}
                  </p>
                </div>
              </div>
            </nav>
          </div>

          <!-- System Activity Messages -->
          <div v-if="message.text" class="mt-6 animate-fade-in">
            <h1 class="font-bold text-sm text-slate-800 mb-2">Notification</h1>
            <div
              :class="[
                'p-2.5 rounded-md border text-xs font-semibold flex items-start gap-3 shadow-sm',
                message.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800',
              ]"
            >
              <!-- Visual Indicator Dot (Aligned to top-left) -->
              <span
                class="flex h-5 w-1.5 rounded-full mt-0.5 shrink-0"
                :class="message.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'"
              ></span>

              <!-- Text Container -->
              <div class="flex-1 space-y-1">
                <!-- If it's an error message containing a list split by semicolons -->
                <template v-if="message.text.includes(';')">
                  <p class="font-bold mb-1.5">{{ message.text.split(':')[0] }}:</p>
                  <ul class="list-disc pl-4 space-y-1 font-medium">
                    <li
                      v-for="(error, index) in message.text
                        .split(':')
                        .slice(1)
                        .join(':')
                        .split(';')"
                      :key="index"
                      v-show="error.trim()"
                    >
                      {{ error.trim() }}
                    </li>
                  </ul>
                </template>

                <!-- Fallback for standard short messages -->
                <span v-else class="block leading-relaxed">{{ message.text }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Form Container -->
        <div class="lg:col-span-3 rounded-md bg-white p-6 sm:p-8 shadow-sm transition-all">
          <form @submit.prevent="handleNext">
            <!-- Step 1: Personal Information -->
            <div v-if="currentStep === 1" class="space-y-8 animate-fade-in">
              <div class="flex justify-between items-center border-b border-slate-100 pb-2">
                <div>
                  <h2 class="text-lg font-bold text-slate-900">Personal Information</h2>
                  <p class="text-xs text-slate-500 mt-0.5">
                    Basic personal data and regional identity configurations.
                  </p>
                </div>
                <!-- Profile Picture Upload -->
                <div
                  class="flex items-center gap-6 bg-slate-50/50 p-4 rounded-md border border-slate-100"
                >
                  <div class="relative group shrink-0">
                    <input
                      ref="profilePictureInput"
                      type="file"
                      accept="image/*"
                      @change="handleFileUpload($event, 'profilePicture')"
                      class="hidden"
                    />
                    <div
                      v-if="!profilePicturePreview"
                      @click="profilePictureInput?.click()"
                      class="w-24 h-24 rounded-full bg-white border border-dashed border-slate-300 flex flex-col items-center justify-center cursor-pointer hover:border-brand-500 hover:bg-brand-50/20 transition-all shadow-sm"
                    >
                      <svg
                        class="w-6 h-6 text-slate-400"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z"
                        />
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z"
                        />
                      </svg>
                    </div>
                    <div v-else class="relative">
                      <img
                        :src="profilePicturePreview"
                        alt="Profile"
                        class="w-24 h-24 rounded-full object-cover ring-2 ring-white shadow"
                      />
                      <button
                        type="button"
                        @click.stop="removeProfilePicturePreview"
                        class="absolute -top-1 -right-1 bg-rose-500 text-white rounded-full p-1 hover:bg-rose-600 shadow transition-colors"
                      >
                        <svg
                          class="w-3.5 h-3.5"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                          viewBox="0 0 24 24"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div>
                    <h3 class="text-sm font-semibold text-slate-800">Profile Photo</h3>
                    <p class="text-xs text-slate-500 mt-0.5">PNG, JPG or JPEG. Max weight 2MB.</p>
                    <button
                      type="button"
                      @click="profilePictureInput?.click()"
                      class="mt-2 inline-flex text-xs font-semibold text-brand-600 hover:text-brand-700"
                    >
                      Upload new image
                    </button>
                  </div>
                </div>
              </div>

              <!-- Input Grid -->
              <div class="grid grid-cols-1 md:grid-cols-4 gap-2">
                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >First Name <span class="text-rose-500">*</span></label
                  >
                  <input
                    v-model="formData.firstName"
                    type="text"
                    required
                    :class="[
                      'w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm',
                      hasFieldError('firstName')
                        ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500'
                        : 'border-slate-200 focus:ring-brand-500/20 focus:border-brand-500',
                    ]"
                    placeholder="John"
                  />
                  <span
                    v-if="hasFieldError('firstName')"
                    class="text-xs text-rose-500 font-medium block"
                    >{{ getFieldError('firstName') }}</span
                  >
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Last Name <span class="text-rose-500">*</span></label
                  >
                  <input
                    v-model="formData.lastName"
                    type="text"
                    required
                    :class="[
                      'w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm',
                      hasFieldError('lastName')
                        ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500'
                        : 'border-slate-200 focus:ring-brand-500/20 focus:border-brand-500',
                    ]"
                    placeholder="Doe"
                  />
                  <span
                    v-if="hasFieldError('lastName')"
                    class="text-xs text-rose-500 font-medium block"
                    >{{ getFieldError('lastName') }}</span
                  >
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Father/Husband Name <span class="text-rose-500">*</span></label
                  >
                  <input
                    v-model="formData.fatherHusbandName"
                    type="text"
                    required
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                    placeholder="Enter name"
                  />
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >CNIC <span class="text-rose-500">*</span></label
                  >
                  <input
                    v-model="formData.cnic"
                    type="text"
                    required
                    @input="formatCNIC"
                    maxlength="15"
                    pattern="\d{5}-\d{7}-\d"
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                    placeholder="12345-1234567-1"
                  />
                  <span class="text-[11px] text-slate-400 block"
                    >Format: 13 digits with dashes</span
                  >
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >CNIC Expiry <span class="text-rose-500">*</span></label
                  >
                  <input
                    v-model="formData.cnicExpiry"
                    type="date"
                    required
                    :min="getCurrentDate()"
                    :max="getMaxDate()"
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                  />
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Date of Birth <span class="text-rose-500">*</span></label
                  >
                  <input
                    v-model="formData.dateOfBirth"
                    type="date"
                    required
                    :min="getMinBirthDate()"
                    :max="getMaxBirthDate()"
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                  />
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Gender <span class="text-rose-500">*</span></label
                  >
                  <select
                    v-model="formData.gender"
                    required
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                  >
                    <option value="">Select Gender</option>
                    <option v-for="gender in dropdownData.genders" :key="gender" :value="gender">
                      {{ formatEnumValue(gender) }}
                    </option>
                  </select>
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Marital Status <span class="text-rose-500">*</span></label
                  >
                  <select
                    v-model="formData.maritalStatus"
                    required
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                  >
                    <option value="">Select Status</option>
                    <option
                      v-for="status in dropdownData.maritalStatuses"
                      :key="status"
                      :value="status"
                    >
                      {{ formatEnumValue(status) }}
                    </option>
                  </select>
                </div>

                <div class="mt-1.5">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Blood Group <span class="text-rose-500">*</span></label
                  >
                  <select
                    v-model="formData.bloodGroup"
                    required
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                  >
                    <option value="">Select Blood Group</option>
                    <option
                      v-for="bloodGroup in dropdownData.bloodGroups"
                      :key="bloodGroup"
                      :value="bloodGroup"
                    >
                      {{ formatBloodGroup(bloodGroup) }}
                    </option>
                  </select>
                </div>
              </div>

              <!-- Address Block -->
              <div class="space-y-1 border-t border-slate-100 pt-2">
                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Personal Address <span class="text-rose-500">*</span></label
                  >
                  <textarea
                    v-model="formData.personalAddress"
                    required
                    rows="2"
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm resize-none"
                    placeholder="Street name, apartment suite details..."
                  ></textarea>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >City <span class="text-rose-500">*</span></label
                    >
                    <input
                      v-model="formData.city"
                      required
                      type="text"
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="City"
                    />
                  </div>
                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >State/Province <span class="text-rose-500">*</span></label
                    >
                    <input
                      v-model="formData.state"
                      required
                      type="text"
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="State"
                    />
                  </div>
                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Zip Code</label
                    >
                    <input
                      v-model="formData.zipCode"
                      type="text"
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="Zip code"
                    />
                  </div>
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Country <span class="text-rose-500">*</span></label
                  >
                  <input
                    v-model="formData.country"
                    required
                    type="text"
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                    placeholder="Country"
                  />
                </div>
              </div>
            </div>

            <!-- Step 2: Contact & Education -->
            <div v-if="currentStep === 2" class="space-y-8 animate-fade-in">
              <div class="border-b border-slate-100 pb-4">
                <h2 class="text-lg font-bold text-slate-900">Contact & Educational Credentials</h2>
                <p class="text-xs text-slate-500 mt-0.5">
                  Corporate communications channels and academic highlights.
                </p>
              </div>

              <div class="space-y-2">
                <h3 class="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Communications
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Personal Email</label
                    >
                    <input
                      v-model="formData.personalEmail"
                      type="email"
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="personal@email.com"
                    />
                  </div>
                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Official Email <span class="text-rose-500">*</span></label
                    >
                    <input
                      v-model="formData.email"
                      type="email"
                      required
                      :class="[
                        'w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm',
                        hasFieldError('email')
                          ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500'
                          : 'border-slate-200 focus:ring-brand-500/20 focus:border-brand-500',
                      ]"
                      placeholder="employee@iris-communications.com"
                    />
                    <span
                      v-if="hasFieldError('email')"
                      class="text-xs text-rose-500 font-medium block"
                      >{{ getFieldError('email') }}</span
                    >
                  </div>

                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Personal Mobile <span class="text-rose-500">*</span></label
                    >
                    <input
                      v-model="formData.personalMobile"
                      type="tel"
                      @input="formatPhoneNumber($event, 'personalMobile')"
                      maxlength="15"
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="+92-3xx-xxxxxxx"
                      required
                    />
                  </div>

                  <div>
  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide">
    Official Mobile <span class="text-xs text-slate-400 normal-case font-normal">(Optional)</span>
  </label>
  <input
    :value="formData.officialMobile"
    @input="formatPhoneNumber($event, 'officialMobile')"
    type="text"
    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
    placeholder="+923001234567"
  />
</div>

                  <!-- Official Email (Optional) -->
<div>
  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide">
    Official Email (Secondary) <span class="text-xs text-slate-400 normal-case font-normal">(Optional)</span>
  </label>
  <input
    v-model="formData.officialEmail"
    type="email"
    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
    placeholder="official@company.com"
  />
</div>

                 <!-- Phone Alternative (Optional) -->
<div>
  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide">
    Phone (Alternative) <span class="text-xs text-slate-400 normal-case font-normal">(Optional)</span>
  </label>
  <input
    :value="formData.phone"
    @input="formatPhoneNumber($event, 'phone')"
    type="text"
    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
    placeholder="+924231234567"
  />
</div>
                </div>
              </div>

              <div class="space-y-2 border-t border-slate-100 pt-6">
                <h3 class="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Academic History
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Education Level <span class="text-rose-500">*</span></label
                    >
                    <select
                      v-model="formData.education"
                      required
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                    >
                      <option value="">Select Education</option>
                      <option
                        v-for="education in dropdownData.educationLevels"
                        :key="education"
                        :value="education"
                      >
                        {{ formatEnumValue(education) }}
                      </option>
                    </select>
                  </div>
                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Institute/University <span class="text-rose-500">*</span></label
                    >
                    <input
                      v-model="formData.educationInstitute"
                      type="text"
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="University name"
                      required
                    />
                  </div>
                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Grade/CGPA <span class="text-rose-500">*</span></label
                    >
                    <input
                      v-model="formData.educationGrade"
                      type="text"
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="3.5 CGPA"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            <!-- Step 3: Employment Details -->
            <div v-if="currentStep === 3" class="space-y-2 animate-fade-in">
              <div class="border-b border-slate-100 pb-4">
                <h2 class="text-lg font-bold text-slate-900">Employment Assignment</h2>
                <p class="text-xs text-slate-500 mt-0.5">
                  Define core workspace structures, reporting lines, and lifecycle dates.
                </p>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div class="md:col-span-3">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Companies <span class="text-rose-500">*</span></label
                  >
                  <div
                    :class="[
                      'mt-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 rounded-sm border p-2.5',
                      hasFieldError('companyIds')
                        ? 'border-rose-300 bg-rose-50/40'
                        : 'border-slate-200 bg-slate-50/60',
                    ]"
                  >
                    <label
                      v-for="company in dropdownData.companies"
                      :key="company.id"
                      class="flex cursor-pointer items-center gap-2 rounded-sm border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition-colors hover:border-brand-300"
                    >
                      <input
                        v-model="formData.companyIds"
                        type="checkbox"
                        :value="company.id"
                        class="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                      />
                      <span class="min-w-0 truncate font-medium">{{ company.name }}</span>
                      <span
                        v-if="company.isDefault"
                        class="ml-auto rounded-full bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold text-brand-700"
                        >Default</span
                      >
                    </label>
                    <p
                      v-if="dropdownData.companies.length === 0"
                      class="text-xs text-slate-500 sm:col-span-2 lg:col-span-3"
                    >
                      No active companies are available.
                    </p>
                  </div>
                  <p v-if="hasFieldError('companyIds')" class="mt-1 text-xs text-rose-600">
                    {{ getFieldError('companyIds') }}
                  </p>
                  <p v-else class="mt-1 text-xs text-slate-500">
                    Select one or more companies for this employee.
                  </p>
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Department <span class="text-rose-500">*</span></label
                  >
                  <select
                    v-model="formData.departmentId"
                    required
                    @change="onDepartmentChange"
                    :class="[
                      'w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm',
                      hasFieldError('departmentId')
                        ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500'
                        : 'border-slate-200 focus:ring-brand-500/20 focus:border-brand-500',
                    ]"
                  >
                    <option value="">Select Department</option>
                    <option
                      v-for="dept in companyFilteredDepartments"
                      :key="dept.id"
                      :value="dept.id"
                    >
                      {{ dept.name }}
                    </option>
                  </select>
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Designation <span class="text-rose-500">*</span></label
                  >
                  <select
                    v-model="formData.designationId"
                    required
                    :disabled="!formData.departmentId"
                    :class="[
                      'w-full px-2 py-1 text-sm border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm',
                      hasFieldError('designationId')
                        ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500'
                        : 'border-slate-200 focus:ring-brand-500/20 focus:border-brand-500',
                      !formData.departmentId
                        ? 'bg-slate-50 text-slate-400 cursor-not-allowed'
                        : 'bg-white',
                    ]"
                  >
                    <option value="">
                      {{
                        !formData.departmentId ? 'Select Department First' : 'Select Designation'
                      }}
                    </option>
                    <option
                      v-for="designation in filteredDesignations"
                      :key="designation.id"
                      :value="designation.id"
                    >
                      {{ designation.title }}
                    </option>
                  </select>
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Position/Job Title <span class="text-rose-500">*</span></label
                  >
                  <input
                    v-model="formData.position"
                    type="text"
                    required
                    :class="[
                      'w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm',
                      hasFieldError('position')
                        ? 'border-rose-300 focus:ring-rose-500/20 focus:border-rose-500'
                        : 'border-slate-200 focus:ring-brand-500/20 focus:border-brand-500',
                    ]"
                    placeholder="Software Engineer"
                  />
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Rank <span class="text-rose-500">*</span></label
                  >
                  <select
                    v-model="formData.userRank"
                    required
                    @change="onRankChange"
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                  >
                    <option value="">Select Rank</option>
                    <option value="DIRECTOR">Director</option>
                    <option value="LINE_MANAGER">Line Manager</option>
                    <option value="EMPLOYEE">Employee</option>
                  </select>
                </div>

                <!-- Supervisor Fields -->
                <div v-if="formData.userRank === 'LINE_MANAGER'" class="md:col-span-2">
                  <label class="text-sm font-medium text-gray-700"
                    >Report to Directors <span class="text-red-500">*</span></label
                  >
                  <div class="relative">
                    <select
                      v-model="formData.supervisorIds"
                      multiple
                      required
                      @change="onDirectorsChange"
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                    >
                      <option
                        v-for="director in dropdownData.directors"
                        :key="director.id"
                        :value="director.id"
                      >
                        {{ director.firstName }} {{ director.lastName }}
                        <span v-if="director.employee"
                          >({{ director.employee.employeeId }} -
                          {{ director.employee.department }})</span
                        >
                      </option>
                    </select>
                    <p class="text-xs text-gray-500 mt-1">
                      Hold Ctrl/Cmd to select multiple directors
                    </p>
                  </div>
                  <span v-if="hasFieldError('supervisorIds')" class="text-xs text-red-500">{{
                    getFieldError('supervisorIds')
                  }}</span>
                </div>

                <div v-if="formData.userRank === 'EMPLOYEE'" class="md:col-span-2">
                  <label class="text-sm font-medium text-gray-700"
                    >Report to Line Manager <span class="text-red-500">*</span></label
                  >
                  <select
                    v-model="formData.supervisorId"
                    @change="onSupervisorChange"
                    required
                    :class="[
                      'w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm',
                      hasFieldError('supervisorId')
                        ? 'border-red-300 focus:ring-red-500'
                        : 'border-gray-200 focus:ring-brand-500',
                    ]"
                  >
                    <option value="">Select Line Manager</option>
                    <option
                      v-for="manager in dropdownData.lineManagers"
                      :key="manager.id"
                      :value="manager.id"
                    >
                      {{ manager.firstName }} {{ manager.lastName }}
                      <span v-if="manager.employee"
                        >({{ manager.employee.employeeId }} -
                        {{ manager.employee.department }})</span
                      >
                    </option>
                  </select>
                  <span v-if="hasFieldError('supervisorId')" class="text-xs text-red-500">{{
                    getFieldError('supervisorId')
                  }}</span>
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Employment Type <span class="text-rose-500">*</span></label
                  >
                  <select
                    v-model="formData.employmentTypeId"
                    required
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                  >
                    <option value="">Select Employment Type</option>
                    <option
                      v-for="type in companyFilteredEmploymentTypes"
                      :key="type.id"
                      :value="type.id"
                    >
                      {{ type.name }}
                    </option>
                  </select>
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Contract Type <span class="text-rose-500">*</span></label
                  >
                  <select
                    v-model="formData.contractTypeId"
                    required
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                  >
                    <option value="">Select Contract Type</option>
                    <option
                      v-for="contract in companyFilteredContractTypes"
                      :key="contract.id"
                      :value="contract.id"
                    >
                      {{ contract.name }}
                    </option>
                  </select>
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Shift <span class="text-rose-500">*</span></label
                  >
                  <select
                    v-model="formData.shiftId"
                    required
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                  >
                    <option value="">Select Shift</option>
                    <option v-for="shift in companyFilteredShifts" :key="shift.id" :value="shift.id">
                      {{ shift.name }}
                    </option>
                  </select>
                </div>

                <div class="">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Leave Policy <span class="text-rose-500">*</span></label
                  >
                  <select
                    v-model="formData.leaveId"
                    required
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                  >
                    <option value="">Select Leave Policy</option>
                    <option
                      v-for="policy in companyFilteredLeavePolicies"
                      :key="policy.id"
                      :value="policy.id"
                    >
                      {{ policy.name }}
                    </option>
                  </select>
                </div>

                <div class="space-y-1.5">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Salary (PKR)</label
                  >
                  <input
                    v-model="formData.salary"
                    type="number"
                    min="0"
                    step="1000"
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                    placeholder="50000"
                  />
                </div>

                <div class="space-y-1.5">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Manager Email</label
                  >
                  <input
                    v-model="formData.manager"
                    type="email"
                    required
                    :readonly="
                      !!(
                        (formData.userRank === 'EMPLOYEE' && formData.supervisorId) ||
                        (formData.userRank === 'LINE_MANAGER' && formData.supervisorIds.length > 0)
                      )
                    "
                    class="w-full px-2 py-1 text-sm border rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm bg-slate-50 read-only:text-slate-500 read-only:border-slate-200"
                    placeholder="Auto-filled email"
                  />
                </div>

                <div class="space-y-1.5">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Date of Joining <span class="text-rose-500">*</span></label
                  >
                  <input
                    v-model="formData.dateOfJoining"
                    required
                    type="date"
                    :max="getCurrentDate()"
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                  />
                </div>

                <div class="space-y-1.5">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Date of Exit (if applicable)</label
                  >
                  <input
                    v-model="formData.dateOfExit"
                    type="date"
                    :min="formData.dateOfJoining || undefined"
                    :max="getCurrentDate()"
                    class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                  />
                </div>
              </div>
            </div>

            <!-- Step 4: Final Details & Documents -->
            <div v-if="currentStep === 4" class="space-y-2 animate-fade-in">
              <div class="border-b border-slate-100 pb-4">
                <h2 class="text-lg font-bold text-slate-900">
                  Security Credentials & Documentation
                </h2>
                <p class="text-xs text-slate-500 mt-0.5">
                  Final profile settings, identity assertions and medical policies.
                </p>
              </div>

              <!-- Refined Banner Indicators -->
              <div
                v-if="!isValidated"
                class="rounded-sm border-l-4 border-amber-500 bg-amber-50/60 p-2 shadow-sm"
              >
                <div class="flex gap-3">
                  <svg
                    class="h-5 w-5 text-amber-600 shrink-0 mt-0.5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                    />
                  </svg>
                  <p class="text-xs font-medium text-amber-800 leading-relaxed">
                    Please explicitly confirm validation via the
                    <strong class="font-bold">"Save Employee"</strong> engine execution logic prior
                    to committing database entries.
                  </p>
                </div>
              </div>

              <div
                v-else
                class="rounded-sm border-l-4 border-emerald-500 bg-emerald-50/60 p-2 shadow-sm"
              >
                <div class="flex gap-3">
                  <svg
                    class="h-5 w-5 text-emerald-600 shrink-0 mt-0.5"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <p class="text-xs font-medium text-emerald-800 leading-relaxed">
                    Identity properties verified cleanly against configuration parameters. Ready to
                    finalize creation architecture.
                  </p>
                </div>
              </div>

              <!-- Password Elements -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div class="space-y-1.5">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Account Password <span class="text-rose-500">*</span></label
                  >
                  <div class="relative">
                    <input
                      :type="showPassword ? 'text' : 'password'"
                      v-model="formData.password"
                      required
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="••••••••"
                    />
                    <button
                      type="button"
                      @click="showPassword = !showPassword"
                      class="absolute right-3 top-2 text-slate-400 hover:text-slate-600"
                    >
                      <svg
                        class="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                        />
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
                <div class="space-y-1.5">
                  <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                    >Confirm Password <span class="text-rose-500">*</span></label
                  >
                  <div class="relative">
                    <input
                      v-model="confirmPassword"
                      :type="showConfirmPassword ? 'text' : 'password'"
                      required
                      :class="[
                        'w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm',
                        hasFieldError('confirmPassword')
                          ? 'border-red-300 focus:ring-red-500'
                          : 'border-gray-200 focus:ring-brand-500',
                      ]"
                      placeholder="Confirm password"
                    />
                    <button
                      type="button"
                      @click="showConfirmPassword = !showConfirmPassword"
                      class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                    >
                      <svg
                        v-if="showConfirmPassword"
                        class="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L6.757 6.757M9.878 9.878a3 3 0 00-.007 4.243m4.242-4.242L16.24 7.757m-6.364 6.364a3 3 0 004.242 0m0-4.242L13.878 9.878m-4.242 4.242L6.757 17.121"
                        />
                      </svg>
                      <svg
                        v-else
                        class="h-5 w-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          stroke-width="2"
                          d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                        />
                      </svg>
                    </button>
                  </div>
                  <span v-if="hasFieldError('confirmPassword')" class="text-xs text-red-500">{{
                    getFieldError('confirmPassword')
                  }}</span>
                </div>
              </div>

              <!-- Emergency Contact Block -->
              <div class="space-y-2 border-t border-slate-100 pt-3">
                <h3 class="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Emergency Safety Contact
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Contact Name <span class="text-xs text-slate-400 normal-case font-normal">(Optional)</span></label
                    >
                    <input
                      v-model="formData.emergencyContactName"
                      type="text"
                      required
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="Name"
                    />
                  </div>
                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Contact Phone <span class="text-xs text-slate-400 normal-case font-normal">(Optional)</span></label
                    >
                    <input
                      v-model="formData.emergencyContactPhone"
                      type="tel"
                      required
                      @input="formatPhoneNumber($event, 'emergencyContactPhone')"
                      maxlength="15"
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="+92-3xx-xxxxxxx"
                    />
                  </div>
                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Relationship <span class="text-xs text-slate-400 normal-case font-normal">(Optional)</span></label
                    >
                    <input
                      v-model="formData.emergencyContactRelation"
                      type="text"
                      required
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="e.g., Spouse, Mother"
                    />
                  </div>

                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Contact Email <span class="text-xs text-slate-400 normal-case font-normal">(Optional)</span></label
                    >
                    <input
                      v-model="formData.emergencyContactEmail"
                      type="email"
                      required
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="emergency@contact.com"
                    />
                  </div>

                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Emergency Contact Address <span class="text-xs text-slate-400 normal-case font-normal">(Optional)</span></label
                    >
                    <textarea
                      v-model="formData.emergencyContactAddress"
                      rows="2"
                      required
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="emergency@contact.com"
                    ></textarea>
                  </div>

                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Alternate Phone <span class="text-xs text-slate-400 normal-case font-normal">(Optional)</span></label
                    >
                    <input
                      v-model="formData.emergencyContactAlternatePhone"
                      type="tel"
                      @input="formatPhoneNumber($event, 'emergencyContactAlternatePhone')"
                      maxlength="15"
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="+92-3xx-xxxxxxx"
                    />
                    <span class="text-xs text-gray-500">Format: +92-3xx-xxxxxxx</span>
                  </div>

                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Attendance ID <span class="text-rose-500">*</span></label
                    >
                    <input
                      v-model="formData.employeeId"
                      type="number"
                      required
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="100018"
                    />
                  </div>
                </div>
              </div>

              <!-- Insurance Matrix Configuration -->
              <div class="space-y-2 border-t border-slate-100 pt-2">
                <div
                  class="flex items-center space-x-3 bg-slate-50 p-1 rounded-sm border border-slate-200/60"
                >
                  <input
                    v-model="formData.hasInsurance"
                    type="checkbox"
                    id="hasInsurance"
                    class="h-4 w-4 text-brand-600 focus:ring-brand-500/30 border-slate-300 rounded transition-all cursor-pointer"
                  />
                  <label
                    for="hasInsurance"
                    class="text-sm font-semibold text-slate-700 cursor-pointer select-none"
                    >Deploy Health Insurance Policies</label
                  >
                </div>

                <div
                  v-if="formData.hasInsurance"
                  class="space-y-2 px-2 bg-slate-50/50 rounded-md border border-slate-200/80 animate-fade-in"
                >
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div class="">
                      <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                        >Card Number</label
                      >
                      <input
                        v-model="formData.insuranceCardNo"
                        type="text"
                        :required="formData.hasInsurance"
                        class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                        placeholder="INS-XXX"
                      />
                    </div>
                    <div class="">
                      <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                        >Insured Name</label
                      >
                      <input
                        v-model="formData.insuranceInsuredName"
                        type="text"
                        :required="formData.hasInsurance"
                        class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                        placeholder="Full legal name"
                      />
                    </div>

                    <div class="">
                      <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                        >Employee No.</label
                      >
                      <input
                        v-model="formData.insuranceEmployeeNo"
                        type="text"
                        :required="formData.hasInsurance"
                        class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                        placeholder="Enter employee number"
                      />
                    </div>

                    <div class="">
                      <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                        >CNIC No.</label
                      >
                      <input
                        v-model="formData.cnic"
                        type="text"
                        disabled
                        class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                        placeholder="Taken from employee CNIC"
                      />
                    </div>

                    <div class="">
                      <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                        >Date of Birth</label
                      >
                      <input
                        :value="formData.dateOfBirth"
                        type="date"
                        disabled
                        class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                        placeholder="Taken from employee CNIC"
                      />
                      <span class="text-xs text-gray-500">Auto-filled from employee details</span>
                    </div>

                    <div class="">
                      <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                        >Valid Up To</label
                      >
                      <input
                        v-model="formData.insuranceValidUpto"
                        type="date"
                        :required="formData.hasInsurance"
                        :min="getCurrentDate()"
                        class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                        placeholder="Taken from employee CNIC"
                      />
                      <span class="text-xs text-gray-500">Policy expiry date</span>
                    </div>

                    <div v-if="formData.maritalStatus === 'MARRIED'" class="space-y-1.5">
                      <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                        >Spouse/Children Names</label
                      >
                      <textarea
                        v-model="formData.insuranceSpouseChildren"
                        rows="2"
                        class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                        placeholder="Enter names of spouse and/or children covered under this policy"
                      ></textarea>
                    </div>
                    <!-- Benefits Covered -->
                    <div>
                      <h4 class="text-md font-semibold text-gray-800 mb-4">Benefits Covered</h4>
                      <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <div class="space-y-2">
                          <label class="text-sm font-medium text-gray-700">Hospitalization</label>
                          <input
                            v-model="formData.insuranceHospitalization"
                            type="number"
                            min="0"
                            step="1000"
                            class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                            placeholder="Amount covered for hospitalization"
                          />
                        </div>

                        <div class="space-y-2">
                          <label class="text-sm font-medium text-gray-700">Room Limit</label>
                          <input
                            v-model="formData.insuranceRoomLimit"
                            type="number"
                            min="0"
                            step="1000"
                            class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                            placeholder="Room rent limit per day"
                          />
                        </div>
                      </div>
                    </div>

                    <!-- Maternity Benefits (only if married) -->
                    <div v-if="formData.maritalStatus === 'MARRIED'">
                      <h4 class="text-md font-semibold text-gray-800 mb-4">Maternity Benefits</h4>
                      <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                        <div class="space-y-2">
                          <label class="text-sm font-medium text-gray-700">Normal Delivery</label>
                          <input
                            v-model="formData.insuranceNormalDelivery"
                            type="number"
                            min="0"
                            step="1000"
                            class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                            placeholder="Amount covered for normal delivery"
                          />
                        </div>

                        <div class="space-y-2">
                          <label class="text-sm font-medium text-gray-700"
                            >Complicated Delivery</label
                          >
                          <input
                            v-model="formData.insuranceComplicatedDelivery"
                            type="number"
                            min="0"
                            step="1000"
                            class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                            placeholder="Amount covered for complicated delivery"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <!-- Insurance Card Image Upload -->
                  <div class="my-2">
                    <label class="text-sm font-medium text-gray-700">Insurance Card Image</label>
                    <div
                      class="border-2 border-dashed border-gray-300 rounded-md p-4 text-center hover:border-brand-400 transition-colors"
                    >
                      <input
                        ref="insuranceCardInput"
                        type="file"
                        accept="image/*"
                        @change="handleFileUpload($event, 'insuranceCard')"
                        class="hidden"
                      />
                      <div
                        v-if="!insuranceCardPreview"
                        @click="insuranceCardInput?.click()"
                        class="cursor-pointer"
                      >
                        <svg
                          class="mx-auto h-12 w-12 text-gray-400"
                          stroke="currentColor"
                          fill="none"
                          viewBox="0 0 48 48"
                        >
                          <path
                            d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                        </svg>
                        <p class="text-sm text-gray-500 mt-2">
                          Click to upload insurance card image
                        </p>
                      </div>
                      <div v-else class="space-y-2">
                        <img
                          :src="insuranceCardPreview"
                          alt="Insurance Card Preview"
                          class="mx-auto max-h-40 rounded-lg"
                        />
                        <div class="flex justify-center space-x-2">
                          <button
                            type="button"
                            @click="insuranceCardInput?.click()"
                            class="text-sm text-brand-600 hover:text-brand-700"
                          >
                            Change
                          </button>
                          <button
                            type="button"
                            @click="removeInsuranceCardPreview"
                            class="text-sm text-red-600 hover:text-red-700"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Shared File Droppers Template Layout -->
              <div class="space-y-2 border-t border-slate-100 pt-2">
                <h3 class="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Document Vault Attachments
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-2 items-stretch">
                  <!-- LEFT COLUMN: CNIC Uploads -->
                  <div class="flex flex-col gap-4 justify-between">
                    <!-- CNIC Front File Drop -->
                    <div class="flex flex-col h-full justify-between">
                      <label
                        class="text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5 block"
                      >
                        CNIC Front Image
                      </label>
                      <div
                        class="border border-dashed border-slate-300 rounded-md p-2 text-center bg-slate-50/50 hover:bg-slate-50 hover:border-brand-500 transition-all cursor-pointer relative flex flex-col justify-center items-center h-full min-h-[100px]"
                        @click="cnicFrontInput?.click()"
                      >
                        <input
                          ref="cnicFrontInput"
                          type="file"
                          accept="image/*"
                          @change="handleFileUpload($event, 'cnicFront')"
                          class="hidden"
                        />
                        <div v-if="!cnicFrontPreview" class="text-slate-400 py-1">
                          <svg
                            class="mx-auto h-6 w-6 stroke-1.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
                            />
                          </svg>
                          <p class="text-xs mt-1 font-medium text-slate-600">
                            Upload Front Side image
                          </p>
                        </div>
                        <div
                          v-else
                          class="flex items-center justify-between gap-3 text-left bg-white p-2 border border-slate-200 rounded-lg w-full"
                          @click.stop
                        >
                          <span class="text-xs font-semibold text-slate-700 truncate max-w-[150px]"
                            >CNIC_Front_Attached.png</span
                          >
                          <button
                            type="button"
                            @click="removeCnicFrontPreview"
                            class="text-xs font-bold text-rose-600 hover:text-rose-700 shrink-0"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>

                    <!-- CNIC Back File Drop -->
                    <div class="flex flex-col h-full justify-between">
                      <label
                        class="text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5 block"
                      >
                        CNIC Back Image
                      </label>
                      <div
                        class="border border-dashed border-slate-300 rounded-md p-3 text-center bg-slate-50/50 hover:bg-slate-50 hover:border-brand-500 transition-all cursor-pointer relative flex flex-col justify-center items-center h-full min-h-[100px]"
                        @click="cnicBackInput?.click()"
                      >
                        <input
                          ref="cnicBackInput"
                          type="file"
                          accept="image/*"
                          @change="handleFileUpload($event, 'cnicBack')"
                          class="hidden"
                        />
                        <div v-if="!cnicBackPreview" class="text-slate-400 py-1">
                          <svg
                            class="mx-auto h-6 w-6 stroke-1.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
                            />
                          </svg>
                          <p class="text-xs mt-1 font-medium text-slate-600">
                            Upload Back Side image
                          </p>
                        </div>
                        <div
                          v-else
                          class="flex items-center justify-between gap-3 text-left bg-white p-2 border border-slate-200 rounded-lg w-full"
                          @click.stop
                        >
                          <span class="text-xs font-semibold text-slate-700 truncate max-w-[150px]"
                            >CNIC_Back_Attached.png</span
                          >
                          <button
                            type="button"
                            @click="removeCnicBackPreview"
                            class="text-xs font-bold text-rose-600 hover:text-rose-700 shrink-0"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- RIGHT COLUMN: Other Documents -->
                  <div class="flex flex-col h-full justify-between">
                    <label
                      class="text-xs font-bold text-slate-700 uppercase tracking-wide mb-1.5 block"
                    >
                      Other Documents
                    </label>
                    <div
                      class="border border-dashed border-slate-300 rounded-md p-4 text-center bg-slate-50/50 hover:bg-slate-50 hover:border-brand-500 transition-all cursor-pointer relative flex flex-col justify-center items-center h-full min-h-[240px]"
                    >
                      <input
                        ref="documentInput"
                        type="file"
                        accept=".pdf,.doc,.docx,image/*"
                        @change="handleFileUpload($event, 'document')"
                        class="hidden"
                      />
                      <div
                        v-if="!formData.documentFile"
                        @click="documentInput?.click()"
                        class="cursor-pointer py-4"
                      >
                        <svg
                          class="mx-auto h-8 w-8 text-slate-400 stroke-1.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
                          />
                        </svg>
                        <p class="text-xs mt-2 font-semibold text-slate-600">
                          Click to upload documents
                        </p>
                        <p class="text-[11px] text-slate-400 mt-0.5">PDF, DOC, Images</p>
                      </div>
                      <div v-else class="space-y-3 w-full p-2">
                        <div v-if="documentPreview" class="mx-auto max-h-32">
                          <img
                            :src="documentPreview"
                            alt="Document Preview"
                            class="mx-auto max-h-32 rounded-lg object-contain"
                          />
                        </div>
                        <div
                          v-else
                          class="flex items-center justify-center space-x-2 bg-white p-2 border border-slate-200 rounded-lg"
                        >
                          <svg
                            class="h-6 w-6 text-brand-500 shrink-0"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm0 2h12v10H4V5zm2 2v2h8V7H6zm0 4v2h6v-2H6z"
                            />
                          </svg>
                          <span
                            class="text-xs font-semibold text-slate-700 truncate max-w-[200px]"
                            >{{ formData.documentFile.name }}</span
                          >
                        </div>
                        <div class="flex justify-center space-x-4 pt-1">
                          <button
                            type="button"
                            @click="documentInput?.click()"
                            class="text-xs font-bold text-brand-600 hover:text-brand-700"
                          >
                            Change
                          </button>
                          <button
                            type="button"
                            @click="removeDocumentFile"
                            class="text-xs font-bold text-red-600 hover:text-red-700"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Action Control Footer Strip -->
            <div class="mt-10 flex items-center justify-between pt-6 border-t border-slate-100">
              <button
                v-if="currentStep > 1"
                type="button"
                @click="
                  (currentStep--, (isValidated = false), (fieldErrors = {}), (message.text = ''))
                "
                class="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-sm transition-colors"
              >
                <svg
                  class="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M15.75 19.5L8.25 12l7.5-7.5"
                  />
                </svg>
                Back
              </button>
              <div v-else></div>

              <button
                v-if="currentStep < steps.length"
                type="submit"
                :disabled="isLoading"
                class="inline-flex items-center gap-2 bg-brand-600 text-white px-5 py-2.5 rounded-sm text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm disabled:opacity-50"
              >
                Continue
                <svg
                  class="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M8.25 4.5l7.5 7.5-7.5 7.5"
                  />
                </svg>
              </button>

              <!-- Step 4: Validate -->
              <button
                v-else-if="!isValidated"
                type="button"
                @click="validateAndSave"
                :disabled="isLoading"
                class="inline-flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-sm text-sm font-semibold hover:bg-slate-800 transition-colors shadow-sm"
              >
                Validate Profile
              </button>

              <!-- Step 4: Create Submit -->
              <button
                v-else
                type="button"
                @click="handleSubmit"
                :disabled="isLoading"
                class="inline-flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-sm text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50"
              >
                <svg v-if="isLoading" class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle
                    class="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="4"
                  ></circle>
                  <path
                    class="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  ></path>
                </svg>
                <span>{{ isLoading ? 'Processing...' : 'Complete Onboarding' }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../utils/axios'
import Swal from 'sweetalert2/dist/sweetalert2.js'
import 'sweetalert2/src/sweetalert2.scss'

const router = useRouter()

// Form states
const currentStep = ref(1)
const isLoading = ref(false)
const confirmPassword = ref('')
const isValidated = ref(false) // Track if form validation passed

// Password visibility toggles
const showPassword = ref(false)
const showConfirmPassword = ref(false)

// Image preview refs
const profilePicturePreview = ref<string | null>(null)
const cnicFrontPreview = ref<string | null>(null)
const cnicBackPreview = ref<string | null>(null)
const documentPreview = ref<string | null>(null)
const insuranceCardPreview = ref<string | null>(null)

// Steps configuration
const steps = ref([
  { title: 'Personal Information', icon: 'user' },
  { title: 'Contact & Education', icon: 'academic-cap' },
  { title: 'Employment Details', icon: 'briefcase' },
  { title: 'Final Details & Documents', icon: 'shield-check' },
])

// Message state
const message = reactive({
  text: '',
  type: '' as 'success' | 'error',
})

// Field errors for validation
const fieldErrors = ref<Record<string, string[]>>({})

// Form data
const formData = reactive({
  firstName: '',
  lastName: '',
  email: '',
  fatherHusbandName: '',
  cnic: '',
  cnicExpiry: '',
  maritalStatus: '',
  dateOfBirth: '',
  bloodGroup: '',
  education: '',
  educationInstitute: '',
  educationGrade: '',
  personalEmail: '',
  personalMobile: '',
  officialMobile: '',
  officialEmail: '',
  userRank: '',
  password: '',
  role: 'EMPLOYEE', // Default role for new employees
  personalAddress: '',
  dateOfJoining: '',
  dateOfExit: '',
  departmentId: '',
  companyIds: [] as string[],
  contractTypeId: '',
  designationId: '',
  shiftId: '',
  leaveId: '',
  position: '',
  manager: '',
  salary: '',
  // currency: 'PKR',
  phone: '',
  gender: '',
  address: '',
  city: '',
  state: '',
  zipCode: '',
  country: 'Pakistan',
  employmentTypeId: '',
  employeeId: '',
  supervisorId: '', // For single supervisor selection (employees)
  supervisorIds: [] as string[], // For multiple supervisor selection (line managers)
  emergencyContactName: '',
  emergencyContactPhone: '',
  emergencyContactEmail: '',
  emergencyContactRelation: '',
  emergencyContactAddress: '',
  emergencyContactAlternatePhone: '',
  cnicFrontFile: null as File | null,
  cnicBackFile: null as File | null,
  documentFile: null as File | null,
  // Insurance Policy fields
  hasInsurance: false,
  insuranceCardNo: '',
  insuranceInsuredName: '',
  insuranceEmployeeNo: '',
  insuranceValidUpto: '',
  insuranceSpouseChildren: '',
  insuranceHospitalization: '',
  insuranceRoomLimit: '',
  insuranceNormalDelivery: '',
  insuranceComplicatedDelivery: '',
  insuranceCardFile: null as File | null,
  profilePictureFile: null as File | null,
})

// Helper function to get field errors
const getFieldError = (fieldName: string): string => {
  return fieldErrors.value[fieldName]?.[0] || ''
}

// Helper function to check if field has error
const hasFieldError = (fieldName: string): boolean => {
  return !!(fieldErrors.value[fieldName] && fieldErrors.value[fieldName].length > 0)
}

// CNIC formatting function
const formatCNIC = (event: Event) => {
  const input = event.target as HTMLInputElement
  let value = input.value.replace(/\D/g, '') // Remove all non-digits

  // Apply formatting: xxxxx-xxxxxxx-x
  if (value.length > 5) {
    value = value.substring(0, 5) + '-' + value.substring(5)
  }
  if (value.length > 13) {
    value = value.substring(0, 13) + '-' + value.substring(13, 14)
  }

  // Limit to 15 characters (13 digits + 2 dashes)
  if (value.length > 15) {
    value = value.substring(0, 15)
  }

  formData.cnic = value
}

// Phone number formatting function
const formatPhoneNumber = (event: Event, fieldName: keyof typeof formData) => {
  const input = event.target as HTMLInputElement
  let value = input.value.replace(/\D/g, '') // Remove all non-digits

  // Add +92 prefix if not present
  if (!value.startsWith('92')) {
    if (value.startsWith('3')) {
      value = '92' + value
    } else if (value.length > 0 && !value.startsWith('92')) {
      value = '92' + value
    }
  }

  // Apply formatting: +92-3xx-xxxxxxx
  let formatted = ''
  if (value.length > 0) {
    formatted = '+92'
    if (value.length > 2) {
      formatted += '-' + value.substring(2, 5)
    }
    if (value.length > 5) {
      formatted += '-' + value.substring(5, 12)
    }
  }

  // Limit to 15 characters
  if (formatted.length > 15) {
    formatted = formatted.substring(0, 15)
  }

  ;(formData as any)[fieldName] = formatted
}

// Client-side validation
const validateStep = (step: number): boolean => {
  let isValid = true
  fieldErrors.value = {}

  if (step === 1) {
    // Step 1: Personal Information - only validate required fields that are actually in step 1
    if (!formData.firstName.trim()) {
      fieldErrors.value.firstName = ['First name is required']
      isValid = false
    }
    if (!formData.lastName.trim()) {
      fieldErrors.value.lastName = ['Last name is required']
      isValid = false
    }
    // Note: email, password, cnic, dateOfBirth are not required in step 1
    // They are in other steps or optional
  } else if (step === 2) {
    // Step 2: Contact & Education validation - only validate required fields in step 2
    if (!formData.email.trim()) {
      fieldErrors.value.email = ['Official email is required']
      isValid = false
    }
    // Note: personalMobile and personalAddress are not required or not in this step
    // personalAddress is in step 1, personalMobile has no required attribute
  } else if (step === 3) {
    // Step 3: Employment validation
    if (formData.companyIds.length === 0) {
      fieldErrors.value.companyIds = ['At least one company is required']
      isValid = false
    }
    if (!formData.departmentId) {
      fieldErrors.value.departmentId = ['Department is required']
      isValid = false
    }
    if (!formData.designationId) {
      fieldErrors.value.designationId = ['Designation is required']
      isValid = false
    }
    if (!formData.position.trim()) {
      fieldErrors.value.position = ['Position is required']
      isValid = false
    }
    if (!formData.userRank) {
      fieldErrors.value.userRank = ['Rank is required']
      isValid = false
    }
    // if (!formData.role) {
    //   fieldErrors.value.role = ['Role is required']
    //   isValid = false
    // }

    // Supervisor validation based on rank
    if (formData.userRank === 'LINE_MANAGER') {
      if (!formData.supervisorIds || formData.supervisorIds.length === 0) {
        fieldErrors.value.supervisorIds = ['At least one director must be selected']
        isValid = false
      }
    } else if (formData.userRank === 'EMPLOYEE') {
      if (!formData.supervisorId) {
        fieldErrors.value.supervisorId = ['A line manager must be selected']
        isValid = false
      }
    }
  } else if (step === 4) {
    // Step 4: Final Details validation
    if (!formData.password) {
      fieldErrors.value.password = ['Password is required']
      isValid = false
    }
    if (formData.password && formData.password !== confirmPassword.value) {
      fieldErrors.value.confirmPassword = ['Passwords do not match']
      isValid = false
    }
  }

  return isValid
}

// Comprehensive validation for all steps before final submission
const validateAndSave = (): void => {
  // Clear previous errors
  fieldErrors.value = {}
  let isValid = true
  const errors: string[] = []

  // Validate all required fields across all steps

  // Step 1: Personal Information
  if (!formData.firstName.trim()) {
    fieldErrors.value.firstName = ['First name is required']
    errors.push('First name is required')
    isValid = false
  }
  if (!formData.lastName.trim()) {
    fieldErrors.value.lastName = ['Last name is required']
    errors.push('Last name is required')
    isValid = false
  }
  if (!formData.fatherHusbandName.trim()) {
    fieldErrors.value.fatherHusbandName = ['Father/Husband name is required']
    errors.push('Father/Husband name is required')
    isValid = false
  }

  // Step 2: Contact & Education
  if (!formData.email.trim()) {
    fieldErrors.value.email = ['Official email is required']
    errors.push('Official email is required')
    isValid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    fieldErrors.value.email = ['Valid email is required']
    errors.push('Valid official email is required')
    isValid = false
  }
  if (!formData.personalMobile.trim()) {
    fieldErrors.value.personalMobile = ['Personal mobile is required']
    errors.push('Personal mobile is required')
    isValid = false
  }
  if (!formData.officialMobile.trim()) {
    fieldErrors.value.officialMobile = ['Official mobile is required']
    errors.push('Official mobile is required')
    isValid = false
  }

  // Step 3: Employment Details
  if (formData.companyIds.length === 0) {
    fieldErrors.value.companyIds = ['At least one company is required']
    errors.push('At least one company is required')
    isValid = false
  }
  if (!formData.position.trim()) {
    fieldErrors.value.position = ['Position/Job Title is required']
    errors.push('Position/Job Title is required')
    isValid = false
  }
  if (!formData.departmentId) {
    fieldErrors.value.departmentId = ['Department is required']
    errors.push('Department is required')
    isValid = false
  }
  if (!formData.designationId) {
    fieldErrors.value.designationId = ['Designation is required']
    errors.push('Designation is required')
    isValid = false
  }
  if (!formData.userRank) {
    fieldErrors.value.userRank = ['Rank is required']
    errors.push('Rank is required')
    isValid = false
  }

  // Supervisor validation based on rank
  if (formData.userRank === 'LINE_MANAGER') {
    if (!formData.supervisorIds || formData.supervisorIds.length === 0) {
      fieldErrors.value.supervisorIds = ['At least one director must be selected']
      errors.push('At least one director must be selected')
      isValid = false
    }
  } else if (formData.userRank === 'EMPLOYEE') {
    if (!formData.supervisorId) {
      fieldErrors.value.supervisorId = ['A line manager must be selected']
      errors.push('A line manager must be selected')
      isValid = false
    }
  }

  if (!formData.employmentTypeId) {
    fieldErrors.value.employmentTypeId = ['Employment type is required']
    errors.push('Employment type is required')
    isValid = false
  }
  if (!formData.contractTypeId) {
    fieldErrors.value.contractTypeId = ['Contract type is required']
    errors.push('Contract type is required')
    isValid = false
  }
  if (!formData.shiftId) {
    fieldErrors.value.shiftId = ['Shift is required']
    errors.push('Shift is required')
    isValid = false
  }
  if (!formData.leaveId) {
    fieldErrors.value.leaveId = ['Leave policy is required']
    errors.push('Leave policy is required')
    isValid = false
  }
  if (!formData.dateOfJoining) {
    fieldErrors.value.dateOfJoining = ['Date of joining is required']
    errors.push('Date of joining is required')
    isValid = false
  }

  // Step 4: Final Details
  if (!formData.password) {
    fieldErrors.value.password = ['Password is required']
    errors.push('Password is required')
    isValid = false
  } else if (formData.password.length < 6) {
    fieldErrors.value.password = ['Password must be at least 6 characters']
    errors.push('Password must be at least 6 characters')
    isValid = false
  }
  if (!confirmPassword.value) {
    fieldErrors.value.confirmPassword = ['Confirm password is required']
    errors.push('Confirm password is required')
    isValid = false
  } else if (formData.password !== confirmPassword.value) {
    fieldErrors.value.confirmPassword = ['Passwords do not match']
    errors.push('Passwords do not match')
    isValid = false
  }
  if (!formData.employeeId) {
    fieldErrors.value.employeeId = ['Attendance ID is required']
    errors.push('Attendance ID is required')
    isValid = false
  }

  if (isValid) {
    // Validation passed
    isValidated.value = true
    message.text = '✓ All validations passed! Click "Create Employee" to submit.'
    message.type = 'success'

    // Scroll to top to see the Create Employee button
    window.scrollTo({ top: 0, behavior: 'smooth' })

    // Clear message after 5 seconds
    setTimeout(() => {
      if (message.type === 'success') {
        message.text = ''
      }
    }, 5000)
  } else {
    // Validation failed
    isValidated.value = false
    const errorCount = errors.length
    const displayErrors = errors.slice(0, 50).join('; ')
    message.text = `❌ Found ${errorCount} validation error${errorCount > 1 ? 's' : ''}: ${displayErrors}${errors.length > 50 ? '...' : ''}`
    message.type = 'error'

    // Scroll to top to see errors
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

// Refs for file inputs
const profilePictureInput = ref<HTMLInputElement>()
const cnicFrontInput = ref<HTMLInputElement>()
const cnicBackInput = ref<HTMLInputElement>()
const documentInput = ref<HTMLInputElement>()
const insuranceCardInput = ref<HTMLInputElement>()

// Dropdown data
const dropdownData = reactive({
  companies: [] as Array<{ id: string; name: string; isDefault: boolean; isActive: boolean }>,
  departments: [] as any[],
  contractTypes: [] as any[],
  designations: [] as any[],
  shifts: [] as any[],
  leavePolicies: [] as any[],
  bloodGroups: [
    'A_POSITIVE',
    'A_NEGATIVE',
    'B_POSITIVE',
    'B_NEGATIVE',
    'AB_POSITIVE',
    'AB_NEGATIVE',
    'O_POSITIVE',
    'O_NEGATIVE',
  ] as any[],
  educationLevels: [
    'PRIMARY',
    'SECONDARY',
    'HIGHER_SECONDARY',
    'BACHELORS',
    'MASTERS',
    'PHD',
    'DIPLOMA',
    'CERTIFICATE',
    'PROFESSIONAL',
  ] as any[],
  maritalStatuses: ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED'] as any[],
  userRanks: [] as any[],
  // roles: ['ADMIN', 'EMPLOYEE'] as any[],
  genders: ['FEMALE', 'MALE'] as any[],
  employmentTypes: [] as any[],
  directors: [] as any[], // Added for supervisor selection
  lineManagers: [] as any[], // Added for supervisor selection
})

// Filtered designations based on selected department
const filteredDesignations = ref<any[]>([])

const availableForSelectedCompanies = (item: any) =>
  formData.companyIds.length > 0 &&
  formData.companyIds.every((companyId) =>
    item.companyAssignments?.some((assignment: any) => assignment.companyId === companyId),
  )

const companyFilteredDepartments = computed(() =>
  dropdownData.departments.filter(
    (item: any) =>
      formData.companyIds.length > 0 &&
      item.companyAssignments?.some((assignment: any) =>
        formData.companyIds.includes(assignment.companyId),
      ),
  ),
)
const companyFilteredContractTypes = computed(() =>
  dropdownData.contractTypes.filter(availableForSelectedCompanies),
)
const companyFilteredShifts = computed(() => dropdownData.shifts.filter(availableForSelectedCompanies))
const companyFilteredLeavePolicies = computed(() =>
  dropdownData.leavePolicies.filter(availableForSelectedCompanies),
)
const companyFilteredEmploymentTypes = computed(() =>
  dropdownData.employmentTypes.filter(availableForSelectedCompanies),
)

watch(
  () => [...formData.companyIds],
  () => {
    if (
      formData.departmentId &&
      !companyFilteredDepartments.value.some((item) => item.id === formData.departmentId)
    ) {
      formData.departmentId = ''
      formData.designationId = ''
      filteredDesignations.value = []
    }
    if (
      formData.contractTypeId &&
      !companyFilteredContractTypes.value.some((item) => item.id === formData.contractTypeId)
    )
      formData.contractTypeId = ''
    if (formData.shiftId && !companyFilteredShifts.value.some((item) => item.id === formData.shiftId))
      formData.shiftId = ''
    if (
      formData.leaveId &&
      !companyFilteredLeavePolicies.value.some((item) => item.id === formData.leaveId)
    )
      formData.leaveId = ''
    if (
      formData.employmentTypeId &&
      !companyFilteredEmploymentTypes.value.some((item) => item.id === formData.employmentTypeId)
    )
      formData.employmentTypeId = ''
  },
)

// Event handlers
const onDepartmentChange = async () => {
  // Reset designation when department changes
  formData.designationId = ''
  filteredDesignations.value = []

  // Find selected department name
  const selectedDepartment = dropdownData.departments.find(
    (dept) => dept.id === formData.departmentId,
  )

  if (selectedDepartment) {
    // Fetch designations for this department
    try {
      const response = await api.get(
        `/employees/designations?departmentName=${encodeURIComponent(selectedDepartment.name)}`,
      )
      if (response.data.success) {
        filteredDesignations.value = response.data.data.designations
      }
    } catch (error) {
      console.error('Error fetching designations:', error)
      filteredDesignations.value = []
    }
  }

  // Fetch supervisors for this department if needed
  fetchSupervisors()
}

const onRankChange = () => {
  // Reset supervisor when rank changes
  formData.supervisorId = ''
  formData.supervisorIds = []
  formData.manager = '' // Clear manager email when rank changes
  // Fetch appropriate supervisors based on rank
  fetchSupervisors()
}

// Auto-fill manager email when line manager is selected
const onSupervisorChange = () => {
  if (formData.supervisorId && formData.userRank === 'EMPLOYEE') {
    // Find the selected line manager
    const selectedManager = dropdownData.lineManagers.find(
      (manager) => manager.id === formData.supervisorId,
    )
    if (selectedManager) {
      // Auto-fill manager email
      formData.manager = selectedManager.email || selectedManager.officialEmail || ''
    }
  } else {
    // Clear manager email if no supervisor selected
    formData.manager = ''
  }
}

// Auto-fill manager email when directors are selected for LINE_MANAGER
const onDirectorsChange = () => {
  if (
    formData.supervisorIds &&
    formData.supervisorIds.length > 0 &&
    formData.userRank === 'LINE_MANAGER'
  ) {
    // Find the first selected director
    const firstDirector = dropdownData.directors.find(
      (director) => director.id === formData.supervisorIds[0],
    )
    if (firstDirector) {
      // Auto-fill manager email with the first director's email
      formData.manager = firstDirector.email || firstDirector.officialEmail || ''
    }
  } else {
    // Clear manager email if no directors selected
    if (formData.userRank === 'LINE_MANAGER') {
      formData.manager = ''
    }
  }
}

// Fetch supervisors based on rank
const fetchSupervisors = async () => {
  if (!formData.userRank) return

  try {
    const response = await api.get(`/employees/supervisors-by-rank?rank=${formData.userRank}`)

    if (response.data.success) {
      const supervisors = response.data.data.supervisors

      if (formData.userRank === 'LINE_MANAGER') {
        dropdownData.directors = supervisors
        dropdownData.lineManagers = [] // Clear line managers when selecting director level
      } else if (formData.userRank === 'EMPLOYEE') {
        dropdownData.lineManagers = supervisors
        dropdownData.directors = [] // Clear directors when selecting employee level
      } else if (formData.userRank === 'DIRECTOR') {
        // Directors don't need supervisors
        dropdownData.directors = []
        dropdownData.lineManagers = []
      }
    }
  } catch (error) {
    console.error('Error fetching supervisors:', error)
    dropdownData.directors = []
    dropdownData.lineManagers = []
  }
}

// Helper functions
const formatEnumValue = (value: string) => {
  return value
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (l) => l.toUpperCase())
}

const formatBloodGroup = (value: string) => {
  return value.replace(/_/g, '').replace('NEGATIVE', '-').replace('POSITIVE', '+')
}

// Date helper functions
const getCurrentDate = () => {
  return new Date().toISOString().split('T')[0]
}

const getMaxDate = () => {
  // Max date for CNIC expiry (30 years from now)
  const maxDate = new Date()
  maxDate.setFullYear(maxDate.getFullYear() + 30)
  return maxDate.toISOString().split('T')[0]
}

const getMinBirthDate = () => {
  // Minimum birth date (65 years ago)
  const minDate = new Date()
  minDate.setFullYear(minDate.getFullYear() - 65)
  return minDate.toISOString().split('T')[0]
}

const getMaxBirthDate = () => {
  // Maximum birth date (18 years ago)
  const maxDate = new Date()
  maxDate.setFullYear(maxDate.getFullYear() - 18)
  return maxDate.toISOString().split('T')[0]
}

const resetForm = () => {
  // Reset form data with proper typing
  Object.assign(formData, {
    firstName: '',
    lastName: '',
    email: '',
    fatherHusbandName: '',
    cnic: '',
    cnicExpiry: '',
    maritalStatus: '',
    dateOfBirth: '',
    bloodGroup: '',
    education: '',
    educationInstitute: '',
    educationGrade: '',
    personalEmail: '',
    personalMobile: '',
    officialMobile: '',
    officialEmail: '',
    userRank: '',
    password: '',
    role: 'EMPLOYEE', // Default role for new employees
    personalAddress: '',
    dateOfJoining: '',
    dateOfExit: '',
    departmentId: '',
    companyIds: dropdownData.companies
      .filter((company) => company.isDefault)
      .map((company) => company.id),
    contractTypeId: '',
    designationId: '',
    shiftId: '',
    leaveId: '',
    position: '',
    manager: '',
    salary: '',
    // currency: 'PKR',
    phone: '',
    gender: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'Pakistan',
    employmentTypeId: '',
    supervisorId: '', // For single supervisor selection (employees)
    supervisorIds: [], // For multiple supervisor selection (line managers)
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactEmail: '',
    emergencyContactRelation: '',
    emergencyContactAddress: '',
    emergencyContactAlternatePhone: '',
    cnicFrontFile: null,
    cnicBackFile: null,
    documentFile: null,
    // Insurance fields
    hasInsurance: false,
    insuranceCardNo: '',
    insuranceInsuredName: '',
    insuranceEmployeeNo: '',
    insuranceValidUpto: '',
    insuranceSpouseChildren: '',
    insuranceHospitalization: '',
    insuranceRoomLimit: '',
    insuranceNormalDelivery: '',
    insuranceComplicatedDelivery: '',
    insuranceCardFile: null,
  })
  confirmPassword.value = ''
  insuranceCardPreview.value = null
  message.text = ''
  fieldErrors.value = {}
  currentStep.value = 1

  // Clear previews
  cnicFrontPreview.value = null
  cnicBackPreview.value = null
  documentPreview.value = null
}

// Navigation functions
const handleNext = () => {
  if (validateStep(currentStep.value)) {
    if (currentStep.value < steps.value.length) {
      currentStep.value++
      fieldErrors.value = {} // Clear errors when moving to next step
      isValidated.value = false // Reset validation state
      message.text = '' // Clear messages
    }
  }
}

// Image preview functions
const removeCnicFrontPreview = () => {
  formData.cnicFrontFile = null
  cnicFrontPreview.value = null
  if (cnicFrontInput.value) {
    cnicFrontInput.value.value = ''
  }
}

const removeCnicBackPreview = () => {
  formData.cnicBackFile = null
  cnicBackPreview.value = null
  if (cnicBackInput.value) {
    cnicBackInput.value.value = ''
  }
}

const removeDocumentFile = () => {
  formData.documentFile = null
  documentPreview.value = null
  if (documentInput.value) {
    documentInput.value.value = ''
  }
}

const removeInsuranceCardPreview = () => {
  formData.insuranceCardFile = null
  insuranceCardPreview.value = null
  if (insuranceCardInput.value) {
    insuranceCardInput.value.value = ''
  }
}

// Remove profile picture preview
const removeProfilePicturePreview = () => {
  formData.profilePictureFile = null
  profilePicturePreview.value = null
  if (profilePictureInput.value) {
    profilePictureInput.value.value = ''
  }
}

// Handle file uploads with preview
const handleFileUpload = (
  event: Event,
  type: 'cnicFront' | 'cnicBack' | 'document' | 'insuranceCard' | 'profilePicture',
) => {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (file) {
    if (type === 'profilePicture') {
      formData.profilePictureFile = file
      // Create preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (e) => {
          profilePicturePreview.value = e.target?.result as string
        }
        reader.readAsDataURL(file)
      }
    } else if (type === 'cnicFront') {
      formData.cnicFrontFile = file
      // Create preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (e) => {
          cnicFrontPreview.value = e.target?.result as string
        }
        reader.readAsDataURL(file)
      }
    } else if (type === 'cnicBack') {
      formData.cnicBackFile = file
      // Create preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (e) => {
          cnicBackPreview.value = e.target?.result as string
        }
        reader.readAsDataURL(file)
      }
    } else if (type === 'document') {
      formData.documentFile = file
      // Create preview for images only
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (e) => {
          documentPreview.value = e.target?.result as string
        }
        reader.readAsDataURL(file)
      } else {
        documentPreview.value = null // No preview for non-images
      }
    } else if (type === 'insuranceCard') {
      formData.insuranceCardFile = file
      // Create preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader()
        reader.onload = (e) => {
          insuranceCardPreview.value = e.target?.result as string
        }
        reader.readAsDataURL(file)
      }
    }
    message.text = `File uploaded: ${file.name}`
    message.type = 'success'
  }
}

// Fetch dropdown data on component mount
const fetchFormData = async () => {
  try {
    const response = await api.get('/employees/form-data')
    if (response.data.success) {
      Object.assign(dropdownData, response.data.data)
      if (formData.companyIds.length === 0) {
        formData.companyIds = dropdownData.companies
          .filter((company) => company.isDefault)
          .map((company) => company.id)
      }
    }
  } catch (error) {
    console.error('Error fetching form data:', error)
    message.text = 'Failed to load form data'
    message.type = 'error'
  }
}



const superVisorIds = ref<string[]>([])

// Handle form submission
const handleSubmit = async () => {
  // Validate final step
  if (!validateStep(4)) {
    return
  }

  isLoading.value = true
  message.text = ''
  fieldErrors.value = {}

  // 🔄 SHOW LOADING SWAL
  Swal.fire({
    title: 'Creating employee...',
    text: 'Please wait while we submit the data',
    allowOutsideClick: false,
    allowEscapeKey: false,
    didOpen: () => {
      Swal.showLoading()
    },
  })

  try {
    const formDataToSend = new FormData()

    const {
      cnicFrontFile,
      cnicBackFile,
      documentFile,
      insuranceCardFile,
      supervisorId,
      supervisorIds,
      companyIds,
      ...fieldsToSend
    } = formData

    void cnicFrontFile
    void cnicBackFile
    void documentFile
    void insuranceCardFile
    void supervisorId
    void supervisorIds
    void companyIds

    Object.entries(fieldsToSend).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        formDataToSend.append(key, String(value))
      }
    })

    // Ensure role is always sent (default to EMPLOYEE if not provided)
    if (!formDataToSend.has('role')) {
      formDataToSend.append('role', 'EMPLOYEE')
    }

    formDataToSend.append('companyIds', JSON.stringify(formData.companyIds))

    // Supervisor handling
    if (formData.userRank === 'LINE_MANAGER' && formData.supervisorIds.length > 0) {
      superVisorIds.value = []
      formData.supervisorIds.forEach((id) => {
        superVisorIds.value.push(id)
      })
      formDataToSend.append('supervisorIds', JSON.stringify(superVisorIds.value))
    } else if (formData.userRank === 'EMPLOYEE' && formData.supervisorId) {
      formDataToSend.append('supervisorId', formData.supervisorId)
    }

    // Files
    if (formData.profilePictureFile)
      formDataToSend.append('profilePictureFile', formData.profilePictureFile)
    if (formData.cnicFrontFile) formDataToSend.append('cnicFrontFile', formData.cnicFrontFile)
    if (formData.cnicBackFile) formDataToSend.append('cnicBackFile', formData.cnicBackFile)
    if (formData.documentFile) formDataToSend.append('documentFile', formData.documentFile)
    if (formData.insuranceCardFile)
      formDataToSend.append('insuranceCardFile', formData.insuranceCardFile)

    const response = await api.post('/employees', formDataToSend, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })

    // ✅ SUCCESS
    if (response.data.success) {
      Swal.fire({
        title: 'Employee created successfully!',
        icon: 'success',
        timer: 1200,
        showConfirmButton: false,
      })

      setTimeout(() => {
        router.push('/employees')
      }, 1200)
    }
  } catch (error: any) {
    console.error('Error creating employee:', error)

    // ❌ ERROR SWAL
    Swal.fire({
      title: 'Error creating employee!',
      text: error.response?.data?.message || 'Failed to create employee',
      icon: 'error',
    })

    // Validation errors
    if (error.response?.data?.errors) {
      const backendErrors: Record<string, string[]> = {}
      error.response.data.errors.forEach((err: { field: string; message: string }) => {
        if (!backendErrors[err.field]) backendErrors[err.field] = []
        backendErrors[err.field].push(err.message)
      })
      fieldErrors.value = backendErrors
      message.text = 'Please fix the validation errors below'
      message.type = 'error'
    } else {
      message.text = error.response?.data?.message || 'Failed to create employee'
      message.type = 'error'
    }
  } finally {
    isLoading.value = false
    Swal.close() // ✅ ALWAYS close loading Swal
  }
}

// Initialize component
onMounted(() => {
  fetchFormData()
})
</script>

<style scoped>
@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fade-in 0.3s ease-out;
}
</style>
