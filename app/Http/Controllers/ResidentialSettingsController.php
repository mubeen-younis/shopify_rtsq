<?php

namespace App\Http\Controllers;

use App\Models\ResidentialSettings;
use Illuminate\Http\Request;

class ResidentialSettingsController extends Controller
{
    public function getSettings(Request $request)
    {
        $settings = ResidentialSettings::getSettings($request->store_id);
        if (blank($settings)) {
            return responseContent(arrayOfResponse(true, 'Settings not found'));
        }
        return responseContent(arrayOfResponse(false, '', ['settings' => $settings]));

    }

    public function saveSettings(Request $request)
    {
        $toRemoveKeys = removeCommonKeys();
        $settings = removeKeyValues($toRemoveKeys, $request->all());
        return ResidentialSettings::saveSettings($request->all(), $settings);
    }
}
