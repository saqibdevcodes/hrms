<template>
  <div
    class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6"
  >
    <div class="flex items-center justify-between mb-6">
      <h4 class="text-lg font-semibold text-gray-800 dark:text-white/90">Department Performance</h4>
      <select
        class="text-sm border border-gray-200 rounded-lg px-3 py-1 dark:border-gray-700 dark:bg-gray-800"
      >
        <option>This Month</option>
        <option>Last Month</option>
        <option>This Quarter</option>
      </select>
    </div>

    <div class="relative h-80 mb-6">
      <!-- Simple Bar Chart -->
      <div class="h-full bg-gray-50 dark:bg-gray-800/50 rounded-lg p-6">
        <div class="flex items-end justify-between h-full space-x-4">
          <div class="flex flex-col items-center justify-end h-full">
            <div
              class="bg-blue-500 rounded-t w-12 transition-all duration-300"
              :style="{ height: '75%' }"
            ></div>
            <span class="text-xs text-gray-600 dark:text-gray-400 mt-2">Engineering</span>
            <span class="text-xs font-semibold text-blue-600 dark:text-blue-400">92%</span>
          </div>

          <div class="flex flex-col items-center justify-end h-full">
            <div
              class="bg-green-500 rounded-t w-12 transition-all duration-300"
              :style="{ height: '70%' }"
            ></div>
            <span class="text-xs text-gray-600 dark:text-gray-400 mt-2">Sales</span>
            <span class="text-xs font-semibold text-green-600 dark:text-green-400">87%</span>
          </div>

          <div class="flex flex-col items-center justify-end h-full">
            <div
              class="bg-yellow-500 rounded-t w-12 transition-all duration-300"
              :style="{ height: '68%' }"
            ></div>
            <span class="text-xs text-gray-600 dark:text-gray-400 mt-2">Marketing</span>
            <span class="text-xs font-semibold text-yellow-600 dark:text-yellow-400">84%</span>
          </div>

          <div class="flex flex-col items-center justify-end h-full">
            <div
              class="bg-purple-500 rounded-t w-12 transition-all duration-300"
              :style="{ height: '72%' }"
            ></div>
            <span class="text-xs text-gray-600 dark:text-gray-400 mt-2">HR & Admin</span>
            <span class="text-xs font-semibold text-purple-600 dark:text-purple-400">89%</span>
          </div>

          <div class="flex flex-col items-center justify-end h-full">
            <div
              class="bg-orange-500 rounded-t w-12 transition-all duration-300"
              :style="{ height: '65%' }"
            ></div>
            <span class="text-xs text-gray-600 dark:text-gray-400 mt-2">Operations</span>
            <span class="text-xs font-semibold text-orange-600 dark:text-orange-400">81%</span>
          </div>

          <div class="flex flex-col items-center justify-end h-full">
            <div
              class="bg-red-500 rounded-t w-12 transition-all duration-300"
              :style="{ height: '78%' }"
            ></div>
            <span class="text-xs text-gray-600 dark:text-gray-400 mt-2">Finance</span>
            <span class="text-xs font-semibold text-red-600 dark:text-red-400">96%</span>
          </div>

          <div class="flex flex-col items-center justify-end h-full">
            <div
              class="bg-indigo-500 rounded-t w-12 transition-all duration-300"
              :style="{ height: '74%' }"
            ></div>
            <span class="text-xs text-gray-600 dark:text-gray-400 mt-2">Design</span>
            <span class="text-xs font-semibold text-indigo-600 dark:text-indigo-400">91%</span>
          </div>
        </div>

        <!-- Y-axis labels -->
        <div
          class="absolute left-2 top-4 bottom-16 flex flex-col justify-between text-xs text-gray-500 dark:text-gray-400"
        >
          <span>100%</span>
          <span>75%</span>
          <span>50%</span>
          <span>25%</span>
          <span>0%</span>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="text-center p-4 bg-blue-50 rounded-lg dark:bg-blue-900/20">
        <h5 class="text-lg font-bold text-blue-600 dark:text-blue-400">92%</h5>
        <p class="text-sm text-gray-600 dark:text-gray-300">Engineering</p>
      </div>
      <div class="text-center p-4 bg-green-50 rounded-lg dark:bg-green-900/20">
        <h5 class="text-lg font-bold text-green-600 dark:text-green-400">87%</h5>
        <p class="text-sm text-gray-600 dark:text-gray-300">Sales</p>
      </div>
      <div class="text-center p-4 bg-yellow-50 rounded-lg dark:bg-yellow-900/20">
        <h5 class="text-lg font-bold text-yellow-600 dark:text-yellow-400">84%</h5>
        <p class="text-sm text-gray-600 dark:text-gray-300">Marketing</p>
      </div>
      <div class="text-center p-4 bg-purple-50 rounded-lg dark:bg-purple-900/20">
        <h5 class="text-lg font-bold text-purple-600 dark:text-purple-400">89%</h5>
        <p class="text-sm text-gray-600 dark:text-gray-300">HR & Admin</p>
      </div>
    </div>
  </div>
</template>
