from django.shortcuts import render


def hello(request):
    return render(request, 'pages/hello.html')


def counter(request):
    count = 0
    if request.method == 'POST':
        count = int(request.POST['count']) + 1
    return render(request, 'pages/counter.html', {'count': count})
