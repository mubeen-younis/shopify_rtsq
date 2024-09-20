<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>

    <meta name="shopify-api-key" content="{{config('app.SHOPIFY_CLIENT_ID')}}"/>
    @if(app()->environment()=="staging")
        <meta name="shopify-debug" content="web-vitals" />
    @endif
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">



    <title>Real-time Shipping Quotes</title>

</head>
<body>
<div id="app"></div>


<!-- Excluding routes from App Bridge -->
@if(!\Illuminate\Support\Str::contains(request()->url(),['install','app_logs','approveCharge']))
    <script src="https://cdn.shopify.com/shopifycloud/app-bridge.js"></script>
@endif

<script src="{{ mix('/js/app.js') }}"></script>

</body>
</html>
