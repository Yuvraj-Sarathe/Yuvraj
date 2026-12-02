def Sum(n: int) -> int:
    sum = 0
    while n>0:
        sum += n%10
        n//=10
    if sum>9:
        sum = Sum(sum)
    return sum

n = int(input("Enter a number:"))
print(Sum(n))