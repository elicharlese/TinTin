with open('components/alerts-page.tsx', 'r') as f:
    content = f.read()
new_content = content.replace("you've", "you've")
with open('components/alerts-page.tsx', 'w') as f:
    f.write(new_content)
print('Replaced')
