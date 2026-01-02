# Test file to verify all colors
import sys  # Import statement (Orchid: #8e44ad)

@decorator  # Decorator (Coral Pink: #ff7f50)
class MyClass:  # Class (Sunset Orange: #e67e22)
    """String doc comment (Soft Peach: #f39c12)"""
    
    CONSTANT = 3.14159  # Constant (Violet Purple: #9b59b6)
    
    def __init__(self, name: str):  # Function (Emerald Green: #27ae60)
        self.name = name  # Variable (Turquoise Blue: #2eb4c6)
        self.count = 42   # Number (Lavender: #9b87f5)
    
    def calculate(self, x: int, y: int) -> int:  # Type annotation (Cerulean Blue: #2980b9)
        """Method with parameters"""
        if x > y:  # Keyword (Ruby Red: #e74c3c)
            result = (x + y) * 2  # Operator (Sky Blue: #3498db), Brackets (Golden Yellow: #f1c40f)
        else:
            result = y - x
        
        return result  # Keyword (Ruby Red: #e74c3c)

# Comment (Slate Gray: #7f8c8d)
def main():
    obj = MyClass("test")
    print(f"Result: {obj.calculate(10, 5)}")

if __name__ == "__main__":
    main()
