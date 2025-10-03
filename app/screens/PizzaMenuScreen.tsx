import { FC, useState } from "react"
import { FlatList, Image, ImageStyle, TextStyle, View, ViewStyle } from "react-native"

import { Button } from "@/components/Button"
import { Card } from "@/components/Card"
import { Screen } from "@/components/Screen"
import { Text } from "@/components/Text"
import { useAuth } from "@/context/AuthContext"
import type { AppStackScreenProps } from "@/navigators/AppNavigator"
import { useAppTheme } from "@/theme/context"
import type { ThemedStyle } from "@/theme/types"
import { useHeader } from "@/utils/useHeader"
import { useSafeAreaInsetsStyle } from "@/utils/useSafeAreaInsetsStyle"

interface Pizza {
  id: string
  name: string
  description: string
  price: number
  image: string
  toppings: string[]
}

interface PizzaMenuScreenProps extends AppStackScreenProps<"PizzaMenu"> {}

const mockPizzas: Pizza[] = [
  {
    id: "1",
    name: "Margherita",
    description: "Classic tomato sauce, mozzarella, and fresh basil",
    price: 12.99,
    image: "PIZZA",
    toppings: ["Tomato sauce", "Mozzarella", "Basil"],
  },
  {
    id: "2", 
    name: "Pepperoni",
    description: "Tomato sauce, mozzarella, and pepperoni",
    price: 15.99,
    image: "PIZZA",
    toppings: ["Tomato sauce", "Mozzarella", "Pepperoni"],
  },
  {
    id: "3",
    name: "Supreme",
    description: "Tomato sauce, mozzarella, pepperoni, sausage, peppers, onions, mushrooms",
    price: 18.99,
    image: "PIZZA",
    toppings: ["Tomato sauce", "Mozzarella", "Pepperoni", "Sausage", "Bell peppers", "Onions", "Mushrooms"],
  },
  {
    id: "4",
    name: "Hawaiian",
    description: "Tomato sauce, mozzarella, ham, and pineapple",
    price: 16.99,
    image: "PIZZA",
    toppings: ["Tomato sauce", "Mozzarella", "Ham", "Pineapple"],
  },
]

export const PizzaMenuScreen: FC<PizzaMenuScreenProps> = function PizzaMenuScreen(_props) {
  const { themed, theme } = useAppTheme()
  const { logout } = useAuth()
  const [cart, setCart] = useState<{ [key: string]: number }>({})

  const { navigation } = _props

  useHeader(
    {
      rightTx: "common:logOut",
      onRightPress: logout,
      leftIcon: "back",
      onLeftPress: () => navigation.goBack(),
    },
    [logout, navigation],
  )

  const $bottomContainerInsets = useSafeAreaInsetsStyle(["bottom"])

  const addToCart = (pizzaId: string) => {
    setCart(prev => ({
      ...prev,
      [pizzaId]: (prev[pizzaId] || 0) + 1
    }))
  }

  const removeFromCart = (pizzaId: string) => {
    setCart(prev => {
      const current = prev[pizzaId] || 0
      if (current <= 1) {
        const newCart = { ...prev }
        delete newCart[pizzaId]
        return newCart
      }
      return {
        ...prev,
        [pizzaId]: current - 1
      }
    })
  }

  const getTotalPrice = () => {
    return Object.entries(cart).reduce((total, [pizzaId, quantity]) => {
      const pizza = mockPizzas.find(p => p.id === pizzaId)
      return total + (pizza ? pizza.price * quantity : 0)
    }, 0)
  }

  const getCartItemCount = () => {
    return Object.values(cart).reduce((total, quantity) => total + quantity, 0)
  }

  const renderPizzaItem = ({ item }: { item: Pizza }) => {
    const quantity = cart[item.id] || 0
    
    return (
      <View style={themed($pizzaCard)}>
        <View style={themed($pizzaHeader)}>
          <Text style={themed($pizzaEmoji)}>{item.image}</Text>
          <View style={themed($pizzaInfo)}>
            <Text preset="bold" style={themed($pizzaName)}>
              {item.name}
            </Text>
            <Text style={themed($pizzaDescription)}>
              {item.description}
            </Text>
            <Text preset="bold" style={themed($pizzaPrice)}>
              ${item.price.toFixed(2)}
            </Text>
          </View>
        </View>
        
        <View style={themed($toppingsContainer)}>
          <Text preset="subheading" style={themed($toppingsTitle)}>
            Toppings:
          </Text>
          <Text style={themed($toppingsList)}>
            {item.toppings.join(", ")}
          </Text>
        </View>

        <View style={themed($cartControls)}>
          {quantity > 0 && (
            <View style={themed($quantityControls)}>
              <Button
                text="-"
                onPress={() => removeFromCart(item.id)}
                style={themed($quantityButton)}
              />
              <Text preset="bold" style={themed($quantityText)}>
                {quantity}
              </Text>
              <Button
                text="+"
                onPress={() => addToCart(item.id)}
                style={themed($quantityButton)}
              />
            </View>
          )}
          <Button
            text={quantity > 0 ? "Add More" : "Add to Cart"}
            onPress={() => addToCart(item.id)}
            style={themed($addButton)}
          />
        </View>
      </View>
    )
  }

  const renderHeader = () => (
    <Text preset="heading" style={themed($title)}>
      Pizza Menu
    </Text>
  )

  const renderFooter = () => {
    if (getCartItemCount() === 0) return null
    
    return (
      <View style={themed([$cartSummary, $bottomContainerInsets])}>
        <View style={themed($cartInfo)}>
          <Text preset="bold" style={themed($cartTitle)}>
            Cart ({getCartItemCount()} items)
          </Text>
          <Text preset="bold" style={themed($cartTotal)}>
            Total: ${getTotalPrice().toFixed(2)}
          </Text>
        </View>
        <Button
          preset="reversed"
          text="Checkout"
          onPress={() => {
            // Navigate to checkout screen
            console.log("Navigating to checkout with cart:", cart)
          }}
          style={themed($checkoutButton)}
        />
      </View>
    )
  }

  return (
    <Screen preset="fixed" contentContainerStyle={themed($screenContentContainer)}>
      <FlatList
        data={mockPizzas}
        renderItem={renderPizzaItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={themed($listContainer)}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
      />
    </Screen>
  )
}

const $screenContentContainer: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
})

const $title: ThemedStyle<TextStyle> = ({ spacing }) => ({
  marginBottom: spacing.lg,
  marginTop: spacing.lg,
  textAlign: "center",
})

const $listContainer: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  paddingHorizontal: spacing.lg,
  paddingBottom: spacing.xl,
})

const $pizzaCard: ThemedStyle<ViewStyle> = ({ spacing, colors }) => ({
  marginBottom: spacing.lg,
  padding: spacing.md,
  backgroundColor: colors.palette.neutral100,
  borderRadius: spacing.md,
  borderWidth: 1,
  borderColor: colors.palette.neutral300,
  shadowColor: colors.palette.neutral800,
  shadowOffset: { width: 0, height: 12 },
  shadowOpacity: 0.08,
  shadowRadius: 12.81,
  elevation: 16,
  minHeight: 96,
})

const $pizzaHeader: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  marginBottom: spacing.sm,
})

const $pizzaEmoji: ThemedStyle<TextStyle> = ({ spacing, colors }) => ({
  fontSize: 24,
  marginRight: spacing.md,
  textAlign: "center",
  color: colors.text,
  backgroundColor: colors.palette.neutral200,
  padding: spacing.sm,
  borderRadius: 8,
  minWidth: 60,
})

const $pizzaInfo: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
})

const $pizzaName: ThemedStyle<TextStyle> = ({ spacing }) => ({
  fontSize: 18,
  marginBottom: spacing.xs,
})

const $pizzaDescription: ThemedStyle<TextStyle> = ({ spacing }) => ({
  fontSize: 14,
  marginBottom: spacing.xs,
  opacity: 0.7,
})

const $pizzaPrice: ThemedStyle<TextStyle> = ({ colors }) => ({
  fontSize: 16,
  color: colors.tint,
})

const $toppingsContainer: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  marginBottom: spacing.md,
})

const $toppingsTitle: ThemedStyle<TextStyle> = ({ spacing }) => ({
  fontSize: 14,
  marginBottom: spacing.xs,
})

const $toppingsList: ThemedStyle<TextStyle> = () => ({
  fontSize: 12,
  opacity: 0.7,
})

const $cartControls: ThemedStyle<ViewStyle> = () => ({
  alignItems: "center",
})

const $quantityControls: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  flexDirection: "row",
  alignItems: "center",
  marginBottom: spacing.sm,
})

const $quantityButton: ThemedStyle<ViewStyle> = ({ spacing }) => ({
  width: 40,
  height: 40,
  marginHorizontal: spacing.xs,
})

const $quantityText: ThemedStyle<TextStyle> = ({ spacing }) => ({
  fontSize: 18,
  marginHorizontal: spacing.md,
})

const $addButton: ThemedStyle<ViewStyle> = () => ({
  minWidth: 120,
})

const $cartSummary: ThemedStyle<ViewStyle> = ({ colors, spacing }) => ({
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  backgroundColor: colors.background,
  padding: spacing.md,
  borderTopWidth: 1,
  borderTopColor: colors.border,
})

const $cartInfo: ThemedStyle<ViewStyle> = () => ({
  flex: 1,
})

const $cartTitle: ThemedStyle<TextStyle> = ({ spacing }) => ({
  fontSize: 16,
  marginBottom: spacing.xs,
})

const $cartTotal: ThemedStyle<TextStyle> = ({ colors }) => ({
  fontSize: 18,
  color: colors.tint,
})

const $checkoutButton: ThemedStyle<ViewStyle> = () => ({
  minWidth: 100,
})
