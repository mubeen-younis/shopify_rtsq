
<!DOCTYPE html>
<html>
<body>
<div>
    The import CSV template has finished exporting.
    Use the link below to download the ZIP file.
    Depending on the number of products and variants you have, the ZIP file may contain more than one CSV file.
    If so, these files are unique. You can combine them into a single file if you prefer.
    <br/>
    <a href="{{$link}}">Download</a>
    <br/>
    Refer to the User’s Guide for instructions on how to populate the file. A link to the User’s Guide is available on the User’s Guide tab in the app preferences (settings).
    <br/>
    Store: <a href="{{$storeUrl}}">{{$storeUrl}}</a>
    <p>Sincerely,<br/>
        Customer Support<br/>
        T: 404-369-0680 x2<br/>
        E: support@eniture.com</p>
    <img src="{{asset('assets/images/mailsignature.jpg')}}" width="150px"/>
</div>
</body>
</html>
