package main

import (
	"bufio"
	"encoding/json"
	"fmt"
	"os"
	"strconv"
	"strings"
)

const productsFile = "products.json"

type Product struct {
	Name     string `json:"name"`
	Price    int    `json:"price"`
	Discount int    `json:"discount"`
	InStock  bool   `json:"inStock"`
}

func formatPrice(price int) string {
	return fmt.Sprintf("%d ₽", price)
}

func calculateDiscount(price, percent int) int {
	// Делим цену на части, чтобы не умножать её целиком на процент.
	return (price/100)*percent + (price%100)*percent/100
}

func productStatus(product Product) string {
	if !product.InStock {
		return "Нет в наличии"
	}
	if product.Discount > 0 {
		return "В наличии, со скидкой"
	}
	return "В наличии"
}

func shortDescription(product Product) string {
	finalPrice := product.Price - calculateDiscount(product.Price, product.Discount)
	return fmt.Sprintf("%s — %s (%s)", product.Name, formatPrice(finalPrice), productStatus(product))
}

func main() {
	data, err := os.ReadFile(productsFile)
	if err != nil {
		fmt.Println("Не удалось открыть products.json:", err)
		return
	}

	var products map[string]Product
	if err := json.Unmarshal(data, &products); err != nil {
		fmt.Println("Ошибка в products.json:", err)
		return
	}
	if products == nil {
		products = make(map[string]Product)
	}

	scanner := bufio.NewScanner(os.Stdin)

	for {
		fmt.Println("\n1. Посмотреть товар")
		fmt.Println("2. Добавить товар")
		fmt.Println("3. Удалить товар")
		fmt.Println("0. Выйти")

		choice, ok := readLine(scanner, "Выберите действие: ")
		if !ok {
			if err := scanner.Err(); err != nil {
				fmt.Println("Ошибка ввода:", err)
			}
			return
		}

		switch choice {
		case "1":
			showProduct(scanner, products)
		case "2":
			addProduct(scanner, products)
		case "3":
			deleteProduct(scanner, products)
		case "0":
			return
		default:
			fmt.Println("Выберите пункт от 0 до 3.")
		}
	}
}

func readLine(scanner *bufio.Scanner, prompt string) (string, bool) {
	fmt.Print(prompt)
	if !scanner.Scan() {
		return "", false
	}
	return strings.TrimSpace(scanner.Text()), true
}

func showProduct(scanner *bufio.Scanner, products map[string]Product) {
	id, ok := readLine(scanner, "Введите ID товара, например product-5: ")
	if !ok {
		return
	}

	product, found := products[id]
	if !found {
		fmt.Println("Товар с таким ID не найден.")
		return
	}
	if product.Price < 0 || product.Discount < 0 || product.Discount > 100 {
		fmt.Println("Проверьте цену и скидку товара в products.json.")
		return
	}

	discount := calculateDiscount(product.Price, product.Discount)
	fmt.Println("Цена:", formatPrice(product.Price))
	fmt.Println("Скидка:", formatPrice(discount))
	fmt.Println("Итог:", formatPrice(product.Price-discount))
	fmt.Println("Статус:", productStatus(product))
	fmt.Println("Описание:", shortDescription(product))
}

func addProduct(scanner *bufio.Scanner, products map[string]Product) {
	id, ok := readLine(scanner, "Введите новый ID, например product-10: ")
	if !ok {
		return
	}
	if id == "" {
		fmt.Println("ID не может быть пустым.")
		return
	}
	if _, found := products[id]; found {
		fmt.Println("Товар с таким ID уже существует.")
		return
	}

	name, ok := readLine(scanner, "Название: ")
	if !ok {
		return
	}
	if name == "" {
		fmt.Println("Название не может быть пустым.")
		return
	}

	priceText, ok := readLine(scanner, "Цена в рублях: ")
	if !ok {
		return
	}
	price, err := strconv.Atoi(priceText)
	if err != nil || price < 0 {
		fmt.Println("Цена должна быть целым числом от 0.")
		return
	}

	discountText, ok := readLine(scanner, "Скидка в процентах (0–100): ")
	if !ok {
		return
	}
	discount, err := strconv.Atoi(discountText)
	if err != nil || discount < 0 || discount > 100 {
		fmt.Println("Скидка должна быть целым числом от 0 до 100.")
		return
	}

	stock, ok := readLine(scanner, "В наличии? (да/нет): ")
	if !ok {
		return
	}
	stock = strings.ToLower(stock)
	if stock != "да" && stock != "нет" {
		fmt.Println("Введите «да» или «нет».")
		return
	}

	products[id] = Product{
		Name:     name,
		Price:    price,
		Discount: discount,
		InStock:  stock == "да",
	}
	if err := saveProducts(products); err != nil {
		delete(products, id)
		fmt.Println("Не удалось сохранить товар:", err)
		return
	}
	fmt.Println("Товар добавлен.")
}

func deleteProduct(scanner *bufio.Scanner, products map[string]Product) {
	id, ok := readLine(scanner, "Введите ID товара для удаления: ")
	if !ok {
		return
	}

	product, found := products[id]
	if !found {
		fmt.Println("Товар с таким ID не найден.")
		return
	}

	delete(products, id)
	if err := saveProducts(products); err != nil {
		products[id] = product
		fmt.Println("Не удалось сохранить изменения:", err)
		return
	}
	fmt.Println("Удалён товар:", product.Name)
}

func saveProducts(products map[string]Product) error {
	data, err := json.MarshalIndent(products, "", "  ")
	if err != nil {
		return err
	}
	info, err := os.Stat(productsFile)
	if err != nil {
		return err
	}

	// Заменяем products.json только после успешной записи временного файла.
	file, err := os.CreateTemp(".", "products-*.tmp")
	if err != nil {
		return err
	}
	defer os.Remove(file.Name())

	if err := file.Chmod(info.Mode().Perm()); err != nil {
		file.Close()
		return err
	}
	if _, err := file.Write(append(data, '\n')); err != nil {
		file.Close()
		return err
	}
	if err := file.Close(); err != nil {
		return err
	}
	return os.Rename(file.Name(), productsFile)
}