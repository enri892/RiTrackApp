$files = @(
    @{Path="frontend/src/components/application/filters/Filter/Filter.jsx"; Name="Filter.jsx"},
    @{Path="frontend/src/components/application/riders/RiderCard/RiderCard.jsx"; Name="RiderCard.jsx"},
    @{Path="frontend/src/hooks/useCustomColors.js"; Name="useCustomColors.js"},
    @{Path="frontend/src/hooks/useTenantCities.js"; Name="useTenantCities.js"},
    @{Path="frontend/src/components/application/metrics/hooks/useMetricsData.js"; Name="useMetricsData.js"},
    @{Path="frontend/src/components/application/filters/Filter/hooks/useRidersFilter.js"; Name="useRidersFilter.js (Filter)"},
    @{Path="frontend/src/components/application/map/Map/hooks/useRouteCalculation.js"; Name="useRouteCalculation.js (Map)"},
    @{Path="frontend/src/components/application/map/Map/hooks/useMapPolygons.js"; Name="useMapPolygons.js (Map)"},
    @{Path="frontend/src/components/application/metrics/utils/metricsUtils.js"; Name="metricsUtils.js"},
    @{Path="frontend/src/components/application/settings/CitiesConfiguration/CitiesConfiguration.jsx"; Name="CitiesConfiguration.jsx"},
    @{Path="frontend/src/components/application/riders/RiderCreateModal/RiderCreateModal.jsx"; Name="RiderCreateModal.jsx"},
    @{Path="frontend/src/components/application/riders/RiderDetailModal/RiderDetailModal.jsx"; Name="RiderDetailModal.jsx"},
    @{Path="frontend/src/services/tenantService.js"; Name="tenantService.js"},
    @{Path="frontend/src/components/application/hooks/useRidersFilter.js"; Name="useRidersFilter.js (Application)"},
    @{Path="frontend/src/components/application/hooks/useMetricsDownload.js"; Name="useMetricsDownload.js"},
    @{Path="frontend/src/components/application/metrics/Import/ImportMetricsModal.jsx"; Name="ImportMetricsModal.jsx"},
    @{Path="frontend/src/components/TenantSelector.jsx"; Name="TenantSelector.jsx"},
    @{Path="frontend/src/components/ProtectedRoute.jsx"; Name="ProtectedRoute.jsx"},
    @{Path="frontend/src/hooks/useWebSocket.js"; Name="useWebSocket.js"},
    @{Path="frontend/src/hooks/useRouteCalculation.js"; Name="useRouteCalculation.js (Hooks)"},
    @{Path="frontend/src/hooks/useMapPolygons.js"; Name="useMapPolygons.js (Hooks)"},
    @{Path="frontend/src/utils/tenantUtils.js"; Name="tenantUtils.js"},
    @{Path="frontend/src/utils/errorHandler.js"; Name="errorHandler.js"},
    @{Path="frontend/src/utils/debugAuth.js"; Name="debugAuth.js"},
    @{Path="frontend/src/pages/OnboardingPage.jsx"; Name="OnboardingPage.jsx"},
    @{Path="frontend/src/components/application/success/SuccessModal/SuccessModal.jsx"; Name="SuccessModal.jsx"},
    @{Path="frontend/src/components/application/calendar/Calendar/Calendar.jsx"; Name="Calendar.jsx"}
)

$total = 0
Write-Host "`n=== CONSOLE STATEMENTS REMOVED - SUMMARY ===`n"

foreach ($file in $files) {
    $diff = git diff HEAD $file.Path 2>$null
    if ($diff) {
        $removed = ($diff | Select-String "^-.*console\.(log|error|warn|info|debug|group|groupEnd)").Count
        if ($removed -gt 0) {
            Write-Host ("{0,-50} : {1} statement(s)" -f $file.Name, $removed)
            $total += $removed
        }
    }
}

Write-Host "`n$('-' * 70)"
Write-Host ("TOTAL CONSOLE STATEMENTS REMOVED: {0}" -f $total)
Write-Host "$('-' * 70)`n"
