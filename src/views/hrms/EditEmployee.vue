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
            Update Employee
          </h1>
          <p class="mt-1.5 text-sm text-slate-500">
            Modify employee details, update records, and manage assignments within the organization.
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

                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Official Mobile <span class="text-rose-500">*</span></label
                    >
                    <input
                      v-model="formData.officialMobile"
                      type="tel"
                      @input="formatPhoneNumber($event, 'officialMobile')"
                      required
                      maxlength="15"
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="+92-3xx-xxxxxxx"
                    />
                  </div>

                  <div class="">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Official Email (Secondary) <span class="text-rose-500">*</span></label
                    >
                    <input
                      v-model="formData.officialEmail"
                      type="email"
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      required
                    />
                  </div>

                  <div class="5">
                    <label class="text-xs font-bold text-slate-700 uppercase tracking-wide"
                      >Phone (Alternative) <span class="text-rose-500">*</span></label
                    >
                    <input
                      v-model="formData.phone"
                      type="tel"
                      @input="formatPhoneNumber($event, 'phone')"
                      maxlength="15"
                      class="w-full px-2 py-1 text-sm bg-white border border-slate-200 rounded-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-sm"
                      placeholder="+92-3xx-xxxxxxx"
                      required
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
                      >Contact Name</label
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
                      >Contact Phone</label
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
                      >Relationship</label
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
                      >Contact Email</label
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
                      >Emergency Contact Address</label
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
                      >Alternate Phone</label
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
import { useRouter, useRoute } from 'vue-router'
import api from '../../utils/axios'
import { isAvailableForCompanies } from '../../utils/employeeCompanyScope'
import Swal from 'sweetalert2/dist/sweetalert2.js'
import 'sweetalert2/src/sweetalert2.scss'
import { LogIn } from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()

// Get employee ID from route params
const employeeId = computed(() => route.params.id as string)

// Form state
const currentStep = ref(1)
const isLoading = ref(false)
const isLoadingData = ref(true)
const confirmPassword = ref('')

// Password visibility toggles
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const isValidated = ref(false)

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
  role: '',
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
  currency: 'PKR',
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
    if (!formData.firstName.trim()) {
      fieldErrors.value.firstName = ['First name is required']
      isValid = false
    }
    if (!formData.lastName.trim()) {
      fieldErrors.value.lastName = ['Last name is required']
      isValid = false
    }
  } else if (step === 2) {
    if (!formData.email.trim()) {
      fieldErrors.value.email = ['Official email is required']
      isValid = false
    }
  } else if (step === 3) {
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
    if (!formData.role) {
      fieldErrors.value.role = ['Role is required']
      isValid = false
    }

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
    // Password validation only if provided
    if (formData.password && formData.password !== confirmPassword.value) {
      fieldErrors.value.confirmPassword = ['Passwords do not match']
      isValid = false
    }
  }

  return isValid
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
    ' PRIMARY',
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
  roles: ['ADMIN', 'EMPLOYEE'] as any[],
  genders: ['FEMALE', 'MALE'] as any[],
  employmentTypes: [] as any[],
  directors: [] as any[],
  lineManagers: [] as any[],
})

// Filtered designations based on selected department
const filteredDesignations = ref<any[]>([])

const availableForSelectedCompanies = (item: any) =>
  isAvailableForCompanies(item, formData.companyIds)

const companyFilteredDepartments = computed(() =>
  dropdownData.departments.filter(availableForSelectedCompanies),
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
    // Find the first selected supervisor from directors/line managers
    const firstSupervisor = [...dropdownData.directors, ...dropdownData.lineManagers].find(
      (supervisor) => supervisor.id === formData.supervisorIds[0],
    )
    if (firstSupervisor) {
      // Auto-fill manager email with the first selected supervisor's email
      formData.manager = firstSupervisor.email || firstSupervisor.officialEmail || ''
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
    if (formData.userRank === 'LINE_MANAGER') {
      const [directorsResponse, lineManagersResponse] = await Promise.all([
        api.get('/employees/supervisors-by-rank?rank=LINE_MANAGER'),
        api.get('/employees/supervisors-by-rank?rank=EMPLOYEE'),
      ])

      dropdownData.directors = directorsResponse.data.success
        ? directorsResponse.data.data.supervisors
        : []
      dropdownData.lineManagers = lineManagersResponse.data.success
        ? lineManagersResponse.data.data.supervisors
        : []
    } else {
      const response = await api.get(`/employees/supervisors-by-rank?rank=${formData.userRank}`)
      if (response.data.success) {
        const supervisors = response.data.data.supervisors

        if (formData.userRank === 'EMPLOYEE') {
          dropdownData.lineManagers = supervisors
          dropdownData.directors = []
        } else if (formData.userRank === 'DIRECTOR') {
          dropdownData.directors = []
          dropdownData.lineManagers = []
        }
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

// Navigation functions
const handleNext = () => {
  if (validateStep(currentStep.value)) {
    if (currentStep.value < steps.value.length) {
      currentStep.value++
      fieldErrors.value = {} // Clear errors when moving to next step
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
    }
  } catch (error) {
    console.error('Error fetching form data:', error)
    message.text = 'Failed to load form data'
    message.type = 'error'
  }
}

// Helper function to get image URL
const getImageUrl = (filePath: string) => {
  if (!filePath) return ''

  // If it's already a full URL (e.g. from Cloudinary or full CDN URL), return as-is
  if (/^https?:\/\//i.test(filePath)) {
    return filePath
  }

  // Fix absolute server paths (e.g., /home/user/public_html/.../uploads/file.jpg)
  // Extract just the /uploads/filename part
  if (filePath.includes('/uploads/')) {
    const uploadsIndex = filePath.indexOf('/uploads/')
    filePath = filePath.substring(uploadsIndex)
  }

  // Otherwise, construct local URL (for development/legacy files)
  const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1'

  // Safely remove trailing /api/v1 (with or without trailing slash)
  const backendBaseUrl = apiBaseUrl.replace(/\/api\/v1\/?$/, '')

  // Ensure the path always starts with a single slash
  const normalizedPath = filePath.startsWith('/') ? filePath : `/${filePath}`

  const url = `${backendBaseUrl}${normalizedPath}`
  return url
}

const validateAndSave = () => {
  console.log('hellow')

  if (validateStep(currentStep.value)) {
    isValidated.value = true
    message.text = 'Profile validated successfully! You can now submit the form.'
    message.type = 'success'
  } else {
    message.text = 'Please fix the validation errors before submitting.'
    message.type = 'error'
  }
}

// Fetch employee data
const fetchEmployeeData = async () => {
  try {
    isLoadingData.value = true
    const response = await api.get(`/employees/${employeeId.value}`)

    if (response.data.success) {
      const employee = response.data.data

      // Format dates for input fields
      const formatDateForInput = (date: string | null) => {
        if (!date) return ''
        return new Date(date).toISOString().split('T')[0]
      }

      // Populate form data with employee data
      formData.firstName = employee.firstName || ''
      formData.lastName = employee.lastName || ''
      formData.email = employee.email || ''
      formData.fatherHusbandName = employee.fatherHusbandName || ''
      formData.cnic = employee.cnic || ''
      formData.cnicExpiry = formatDateForInput(employee.cnicExpiry)
      formData.maritalStatus = employee.maritalStatus || ''
      formData.dateOfBirth = formatDateForInput(employee.dateOfBirth)
      formData.bloodGroup = employee.bloodGroup || ''
      formData.education = employee.education || ''
      formData.educationInstitute = employee.educationInstitute || ''
      formData.educationGrade = employee.educationGrade || ''
      formData.personalEmail = employee.personalEmail || ''
      formData.personalMobile = employee.personalMobile || ''
      formData.officialMobile = employee.officialMobile || ''
      formData.officialEmail = employee.officialEmail || ''
      formData.userRank = employee.userRank || ''
      formData.role = employee.role || ''
      formData.personalAddress = employee.personalAddress || ''
      formData.dateOfJoining = formatDateForInput(employee.dateOfJoining || employee.hireDate)
      formData.dateOfExit = formatDateForInput(employee.dateOfExit || employee.endDate)
      formData.departmentId = employee.departmentId || ''
      const assignedCompanyIds = (employee.companyMemberships || []).map(
        (membership: { companyId: string }) => membership.companyId,
      )
      formData.companyIds =
        assignedCompanyIds.length > 0
          ? assignedCompanyIds
          : dropdownData.companies
              .filter((company) => company.isDefault)
              .map((company) => company.id)
      formData.contractTypeId = employee.contractTypeId || ''
      formData.shiftId = employee.shiftId || ''
      formData.leaveId = employee.leaveId || ''
      formData.position = employee.position || ''
      formData.manager = employee.manager || ''
      formData.salary = employee.salary || ''
      formData.currency = employee.currency || 'PKR'
      formData.phone = employee.phone || ''
      formData.gender = employee.gender || ''
      formData.address = employee.address || ''
      formData.city = employee.city || ''
      formData.state = employee.state || ''
      formData.zipCode = employee.zipCode || ''
      formData.country = employee.country || 'Pakistan'
      formData.employmentTypeId = employee.employmentTypeId || ''
      formData.employeeId = employee.employeeId || ''

      // Store designation and supervisor IDs temporarily
      const savedDesignationId = employee.designationId || ''

      // Get supervisor IDs from the new supervisorIds field returned by backend
      const savedSupervisorId = employee.supervisorIds?.[0] || ''
      const savedSupervisorIds: string[] = employee.supervisorIds || []

      // Handle emergency contact details
      if (employee.emergencyDetail) {
        formData.emergencyContactName = employee.emergencyDetail.contactName || ''
        formData.emergencyContactPhone = employee.emergencyDetail.contactPhone || ''
        formData.emergencyContactEmail = employee.emergencyDetail.contactEmail || ''
        formData.emergencyContactRelation = employee.emergencyDetail.relationship || ''
        formData.emergencyContactAddress = employee.emergencyDetail.contactAddress || ''
        formData.emergencyContactAlternatePhone = employee.emergencyDetail.alternatePhone || ''
      }

      // Handle insurance details
      // If insurance data exists but hasInsurance is false, set it to true
      const hasInsuranceData = !!(
        employee.insuranceCardNo ||
        employee.insuranceInsuredName ||
        employee.insuranceEmployeeNo
      )
      formData.hasInsurance = employee.hasInsurance || hasInsuranceData
      formData.insuranceCardNo = employee.insuranceCardNo || ''
      formData.insuranceInsuredName = employee.insuranceInsuredName || ''
      formData.insuranceEmployeeNo = employee.insuranceEmployeeNo || ''
      formData.insuranceValidUpto = formatDateForInput(employee.insuranceValidUpto)
      formData.insuranceSpouseChildren = employee.insuranceSpouseChildren || ''
      formData.insuranceHospitalization = employee.insuranceHospitalization || ''
      formData.insuranceRoomLimit = employee.insuranceRoomLimit || ''
      formData.insuranceNormalDelivery = employee.insuranceNormalDelivery || ''
      formData.insuranceComplicatedDelivery = employee.insuranceComplicatedDelivery || ''

      // Fetch designations for selected department
      if (formData.departmentId) {
        // Temporarily disable designation reset during initial load
        const selectedDepartment = dropdownData.departments.find(
          (dept) => dept.id === formData.departmentId,
        )

        if (selectedDepartment) {
          try {
            const response = await api.get(
              `/employees/designations?departmentName=${encodeURIComponent(selectedDepartment.name)}`,
            )
            if (response.data.success) {
              filteredDesignations.value = response.data.data.designations
              // Restore the saved designation ID after loading designations
              formData.designationId = savedDesignationId
            }
          } catch (error) {
            console.error('Error fetching designations:', error)
            filteredDesignations.value = []
          }
        }
      }

      // Fetch supervisors for selected rank
      if (formData.userRank) {
        try {
          if (formData.userRank === 'LINE_MANAGER') {
            const [directorsResponse, lineManagersResponse] = await Promise.all([
              api.get('/employees/supervisors-by-rank?rank=LINE_MANAGER'),
              api.get('/employees/supervisors-by-rank?rank=EMPLOYEE'),
            ])

            dropdownData.directors = directorsResponse.data.success
              ? directorsResponse.data.data.supervisors
              : []
            dropdownData.lineManagers = lineManagersResponse.data.success
              ? lineManagersResponse.data.data.supervisors
              : []
            // Restore the saved supervisor IDs for line managers
            formData.supervisorIds = savedSupervisorIds
          } else {
            const response = await api.get(
              `/employees/supervisors-by-rank?rank=${formData.userRank}`,
            )
            if (response.data.success) {
              const supervisors = response.data.data.supervisors

              if (formData.userRank === 'EMPLOYEE') {
                dropdownData.lineManagers = supervisors
                dropdownData.directors = []
                // Restore the saved supervisor ID for employees
                formData.supervisorId = savedSupervisorId
              } else if (formData.userRank === 'DIRECTOR') {
                dropdownData.directors = []
                dropdownData.lineManagers = []
              }
            }
          }
        } catch (error) {
          console.error('Error fetching supervisors:', error)
        }
      }

      // Set image previews if available
      if (employee.profilePicture) {
        profilePicturePreview.value = getImageUrl(employee.profilePicture)
      }
      if (employee.cnicPictureFront) {
        cnicFrontPreview.value = getImageUrl(employee.cnicPictureFront)
      }
      if (employee.cnicPictureBack) {
        cnicBackPreview.value = getImageUrl(employee.cnicPictureBack)
      }
      if (employee.degreePicture) {
        documentPreview.value = getImageUrl(employee.degreePicture)
        console.log('documentPreview', documentPreview.value)
      }
      if (employee.insuranceCardPicture) {
        insuranceCardPreview.value = getImageUrl(employee.insuranceCardPicture)
      }
    }
  } catch (error: any) {
    console.error('Error fetching employee data:', error)
    message.text = error.response?.data?.message || 'Failed to load employee data'
    message.type = 'error'
  } finally {
    isLoadingData.value = false
  }
}

const superVisorIds = ref<Array<string>>([])

// Handle form submission
const handleSubmit = async () => {
  // Validate final step
  if (!validateStep(4)) {
    return
  }

  isLoading.value = true
  message.text = ''
  fieldErrors.value = {}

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
      password,
      ...fieldsToSend
    } = formData

    // Suppress unused warnings as we're destructuring to exclude these fields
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

    // Only add password if provided
    if (password && password.trim() !== '') {
      formDataToSend.append('password', password)
    }

    formDataToSend.append('companyIds', JSON.stringify(formData.companyIds))

    // Handle supervisor data based on rank
    if (formData.userRank === 'LINE_MANAGER' && formData.supervisorIds.length > 0) {
      formData.supervisorIds.forEach((id) => {
        superVisorIds.value.push(id)
      })
      formDataToSend.append('supervisorIds', JSON.stringify(superVisorIds.value))
    } else if (formData.userRank === 'EMPLOYEE' && formData.supervisorId) {
      // For employees, send single supervisor ID
      formDataToSend.append('supervisorId', formData.supervisorId)
    }
    // Add files only if new ones were selected
    if (formData.profilePictureFile) {
      formDataToSend.append('profilePictureFile', formData.profilePictureFile)
    }
    if (formData.cnicFrontFile) {
      formDataToSend.append('cnicFrontFile', formData.cnicFrontFile)
    }
    if (formData.cnicBackFile) {
      formDataToSend.append('cnicBackFile', formData.cnicBackFile)
    }
    if (formData.documentFile) {
      formDataToSend.append('documentFile', formData.documentFile)
    }
    if (formData.insuranceCardFile) {
      formDataToSend.append('insuranceCardFile', formData.insuranceCardFile)
    }

    const response = await api.put(`/employees/${employeeId.value}`, formDataToSend, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })

    if (response.data.success) {
      message.text = 'Employee updated successfully!'
      message.type = 'success'

      // Redirect after 2 seconds

      Swal.fire({
        title: 'Employee updated successfully!',
        icon: 'success',
        timer: 1200,
        showConfirmButton: false,
      })
      setTimeout(() => {
        router.push('/employees')
      }, 1200)
    }
  } catch (error: any) {
    console.error('Error updating employee:', error)

    // Handle validation errors from backend
    if (error.response?.data?.errors) {
      const backendErrors: Record<string, string[]> = {}
      error.response.data.errors.forEach((err: { field: string; message: string }) => {
        if (!backendErrors[err.field]) {
          backendErrors[err.field] = []
        }
        backendErrors[err.field].push(err.message)
      })
      fieldErrors.value = backendErrors
      message.text = 'Please fix the validation errors below'
      message.type = 'error'
    } else {
      // Show detailed error message from backend
      const errorMsg = error.response?.data?.message || 'Failed to update employee'
      const errorDetails = error.response?.data?.error

      if (errorDetails && errorDetails !== errorMsg) {
        message.text = `${errorMsg}: ${errorDetails}`
      } else {
        message.text = errorMsg
      }
      message.type = 'error'

      // Log full error for debugging
      console.error('Full error details:', {
        message: errorMsg,
        details: errorDetails,
        code: error.response?.data?.meta?.code,
        status: error.response?.status,
      })
    }
  } finally {
    isLoading.value = false
  }
}

// Initialize component
onMounted(async () => {
  await fetchFormData()
  await fetchEmployeeData()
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
