def rev(num: int) -> int:
    rev = 0
    if num<0:
        n = -num
    else:
        n = num
    while n>0:
        digit = n%10
        rev = rev*10+digit
        n//=10
    if num<0:
        rev = -rev
    return rev

n = int(input("Enter a number:"))
print("Reverse of", n, "is", rev(n))